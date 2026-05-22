# Audsie MVP - Technical Specifications
## Smart Contract & Frontend API Contract

**Status:** Ready for Implementation  
**Date:** 2026-05-21  

---

## Critical Decisions (Locked)

✅ **Backend**: Offline-first (localStorage + PIN, no Supabase)  
✅ **Test Data**: Batch import from CSV  
✅ **Demo Payment**: Live send (with pre-recorded fallback)  
✅ **Categories**: Customizable per merchant (stored on-chain)  
✅ **Priority Screens**: Setup, Dashboard, Ledger (drag-drop), Export (others optional)  

---

## Part 1: Soroban Smart Contract Specification

### Contract Name
`AuditLedger` (file: `contract/src/lib.rs`)

### Data Types

#### MerchantProfile
```rust
pub struct MerchantProfile {
    pub merchant_id: Bytes,          // Public key bytes
    pub total_transactions: u64,     // Running counter
    pub category_versions: Map<u32, u32>, // category_id → version (for custom cats)
}
```

#### Transaction
```rust
pub struct Transaction {
    pub tx_id: u64,                  // Unique per merchant
    pub merchant_id: Bytes,
    pub amount_stroops: i128,        // 1 XLM = 10^7 stroops
    pub channel: Symbol,             // "stellar", "cash", "gcash", "maya"
    pub timestamp_s: u64,            // Unix timestamp
    pub hash_ref: Bytes,             // Optional: Stellar tx hash
}
```

#### CategoryAssignment
```rust
pub struct CategoryAssignment {
    pub tx_id: u64,
    pub category_id: u32,            // Merchant's custom ID
    pub assigned_at_s: u64,
    pub assigned_by: Symbol,         // "merchant" or "system"
}
```

#### CategoryRetag
```rust
pub struct CategoryRetag {
    pub tx_id: u64,
    pub old_category_id: u32,
    pub new_category_id: u32,
    pub reason: Symbol,              // e.g., "customer_refund"
    pub retagged_at_s: u64,
}
```

#### CustomCategory
```rust
pub struct CustomCategory {
    pub category_id: u32,            // Merchant-assigned ID
    pub name: Symbol,                // "Revenue", "Rent", etc.
    pub created_by: Bytes,           // Merchant public key
    pub version: u32,                // For schema evolution
}
```

### Public Functions

#### 1. `initialize_merchant(merchant_id: Bytes) -> Result<(), Symbol>`
**Purpose**: Set up a new merchant profile on-chain  
**Caller**: Merchant (via their public key)  
**Behavior**:
- Check if merchant already exists (fail if yes)
- Create new MerchantProfile
- Emit event: `merchant-initialized` with merchant_id
- Return Ok()

**Event**:
```json
{
  "type": "merchant-initialized",
  "merchant_id": "GBJC5TWU...",
  "timestamp_s": 1716259200
}
```

---

#### 2. `record_transaction(merchant_id: Bytes, amount_stroops: i128, channel: Symbol, timestamp_s: u64, hash_ref: Option<Bytes>) -> Result<u64, Symbol>`
**Purpose**: Record an incoming or outgoing transaction  
**Caller**: Merchant or backend service  
**Behavior**:
- Verify merchant exists (fail if not)
- Increment merchant's tx_id counter
- Store Transaction in persistent storage keyed by (merchant_id, tx_id)
- Emit event: `transaction-recorded` with tx_id, amount, channel
- Return tx_id

**Storage Key**: `("transactions", merchant_id, tx_id)`

**Event**:
```json
{
  "type": "transaction-recorded",
  "merchant_id": "GBJC5TWU...",
  "tx_id": 1,
  "amount_stroops": 100000000,
  "channel": "stellar",
  "timestamp_s": 1716259200
}
```

---

#### 3. `create_category(merchant_id: Bytes, category_id: u32, name: Symbol) -> Result<(), Symbol>`
**Purpose**: Let merchant create a custom transaction category  
**Caller**: Merchant  
**Behavior**:
- Verify merchant exists
- Check if category_id already used by merchant (fail if yes)
- Store CustomCategory in persistent storage
- Emit event: `category-created` with category_id, name
- Return Ok()

**Storage Key**: `("categories", merchant_id, category_id)`

**Event**:
```json
{
  "type": "category-created",
  "merchant_id": "GBJC5TWU...",
  "category_id": 101,
  "name": "Revenue",
  "timestamp_s": 1716259200
}
```

---

#### 4. `tag_transaction(merchant_id: Bytes, tx_id: u64, category_id: u32) -> Result<(), Symbol>`
**Purpose**: Assign a category to an untagged transaction (immutable)  
**Caller**: Merchant  
**Behavior**:
- Verify merchant exists
- Verify transaction exists (fail if not)
- Verify transaction is NOT already tagged (fail if yes)
- Verify category exists (fail if not)
- Store CategoryAssignment
- Emit event: `transaction-tagged`
- Return Ok()

**Storage Key**: `("category_assignments", merchant_id, tx_id)`

**Event**:
```json
{
  "type": "transaction-tagged",
  "merchant_id": "GBJC5TWU...",
  "tx_id": 1,
  "category_id": 101,
  "timestamp_s": 1716259201
}
```

---

#### 5. `retag_transaction(merchant_id: Bytes, tx_id: u64, new_category_id: u32, reason: Symbol) -> Result<(), Symbol>`
**Purpose**: Change a transaction's category with audit trail  
**Caller**: Merchant  
**Behavior**:
- Verify merchant exists
- Verify transaction exists
- Retrieve current category (fail if not tagged yet)
- Verify new category exists
- Store CategoryRetag in persistent storage
- Update CategoryAssignment to new category
- Emit event: `transaction-retagged` with old/new category, reason
- Return Ok()

**Storage Key (new)**: `("retagged_history", merchant_id, tx_id, timestamp_s)`

**Event**:
```json
{
  "type": "transaction-retagged",
  "merchant_id": "GBJC5TWU...",
  "tx_id": 1,
  "old_category_id": 101,
  "new_category_id": 102,
  "reason": "customer_refund",
  "timestamp_s": 1716259210
}
```

---

#### 6. `get_transaction(merchant_id: Bytes, tx_id: u64) -> Result<Transaction, Symbol>`
**Purpose**: Retrieve transaction details  
**Caller**: Merchant  
**Behavior**:
- Verify merchant exists
- Look up transaction from persistent storage
- Return Transaction or error if not found

---

#### 7. `get_category_assignment(merchant_id: Bytes, tx_id: u64) -> Result<u32, Symbol>`
**Purpose**: Get current category ID for a transaction  
**Caller**: Merchant  
**Behavior**:
- Verify merchant exists
- Look up CategoryAssignment
- Return category_id or error if not tagged

---

#### 8. `get_merchant_transactions_count(merchant_id: Bytes) -> Result<u64, Symbol>`
**Purpose**: Get total transaction count for a merchant  
**Caller**: Merchant  
**Behavior**:
- Return total_transactions from MerchantProfile

---

#### 9. `list_merchant_categories(merchant_id: Bytes) -> Result<Vec<CustomCategory>, Symbol>`
**Purpose**: List all categories created by merchant  
**Caller**: Merchant  
**Behavior**:
- Query persistent storage for all ("categories", merchant_id, *)
- Return vector of CustomCategory structs

---

### Event Topics

All events are indexed by `merchant_id` to enable filtering by merchant.

**Event Emission Pattern**:
```rust
env.events().publish(("merchant", merchant_id), event_data);
```

This allows frontend to query: `"Give me all events where topic0 = merchant_id"`

---

## Part 2: Frontend Component & Hook Specifications

### Must-Have Screens (4)

#### Screen 1: Setup (`/setup`)
**Purpose**: Create wallet, generate keypair, set PIN  
**Route**: `/setup` (auto-redirect here if no keypair in localStorage)

**UI Flow**:
1. Greeting: "Welcome to Audsie! Let's set up your wallet"
2. Generate keypair button
3. Display public key (masked except last 8 chars)
4. Display recovery phrase (BIP39 or just keypair words)
5. Set PIN (4-8 digits)
6. Confirm PIN
7. Store in localStorage (encrypted)
8. Button: "Next" → `/dashboard`

**Data Flow**:
- Generate keypair: `const { publicKey, secretKey } = Keypair.random()`
- Encrypt: `AES.encrypt(secretKey, PIN)`
- Store: `localStorage.setItem('audsie.keypair.encrypted', ...)`

**Error Handling**:
- "PIN must be 4-8 digits"
- "Keypair generation failed" (rare)

---

#### Screen 2: Dashboard (`/dashboard`)
**Purpose**: Show balance, recent transactions, action buttons  
**Route**: `/dashboard` (default home)

**UI Elements**:
- Top: "Welcome, Merchant!" (name from localStorage or "Merchant")
- Big balance card: "20 XLM = ₱1,000" (show both)
- Action buttons (2 cols):
  - "Receive Payment" → `/receive` (QR)
  - "Record Payment" → `/import-csv` (or manual)
  - "Categorize" → `/ledger`
  - "View History" → `/history` (optional)
- Recent transaction list (3 most recent)
- Bottom navigation (fixed)

**Data Flow**:
- Poll Horizon API: `GET /accounts/{PUBLIC_KEY}`
- Extract balance: `balances[0].balance` (XLM)
- Convert to PHP: `XLM * 50`
- Poll interval: 5 seconds

**Error Handling**:
- If Horizon call fails: show last cached balance + "Last updated: X min ago"
- If no transactions: show "No transactions yet. Generate a QR code to receive payment!"

---

#### Screen 3: Ledger (`/ledger`)
**Purpose**: Categorize transactions via drag-and-drop  
**Route**: `/ledger`

**UI Layout**:
- Title: "Categorize Your Transactions"
- Left side: Untagged transactions (draggable cards)
  - Card format: "10 XLM | 2026-05-21 | Channel: GCash"
  - Use `react-dnd` to make draggable
- Right side: Category buckets (drop targets)
  - Each category (Revenue, Rent, Supplies, etc.) as a drop zone
  - Show count: "Revenue (3)"

**Drag-and-Drop Flow**:
1. User drags transaction card from left
2. Drops on category bucket on right
3. Show loading spinner (2-5 seconds)
4. Call Soroban: `contract.invoke('tag_transaction', [tx_id, category_id])`
5. On success: card moves to category, show "✓ Synced"
6. On error: show error toast, return card to left

**Retag Flow** (if user drags from one category to another):
1. Show modal: "Why are you changing this?"
2. Input: dropdown with reasons ("Customer refund", "Miscategorized", etc.)
3. Call Soroban: `contract.invoke('retag_transaction', [tx_id, new_cat_id, reason])`
4. Similar flow to above

**Data Loading**:
- Fetch transactions from Horizon
- Fetch category assignments from Soroban RPC
- Filter: show only untagged in left side

---

#### Screen 4: Export (`/export`)
**Purpose**: Download PDF audit report  
**Route**: `/export`

**UI Flow**:
1. Title: "Download Audit Report"
2. Date range selector:
   - From: date picker
   - To: date picker
   - Default: last 3 months
3. Button: "Generate PDF"
4. Show progress: "Querying blockchain..." → "Generating PDF..." → "Ready!"
5. Button: "Download" (triggers browser download)

**PDF Content**:
- Header: "AUDSIE VERIFIED AUDIT REPORT"
- Merchant info: Name (from localStorage), Public Key (masked), Report Date
- Date range: From XX to YY
- Table: Date | Amount (₱) | Category | Channel | Stellar Tx Link
- Footer: "Report generated from Stellar blockchain. Verify at links above."
- Disclaimer: "This report is immutable and auditable."

**Data Flow**:
- Query Soroban RPC for all events with merchant_id filter
- Events to retrieve:
  - `transaction-recorded` (get transactions)
  - `transaction-tagged` (get categories)
  - `transaction-retagged` (show audit trail in table notes)
- Build data structure: `[ { date, amount, category, channel, tx_link }, ... ]`
- Generate PDF: `jsPDF + html2canvas`

**Error Handling**:
- If no transactions: "No transactions to export. Generate a QR code to receive payment first."
- If Soroban query times out: show error, offer retry

---

### Optional Screens (2) - Time Permitting

#### Screen 5: QR Code (`/receive`)
**Purpose**: Display QR code for receiving payments  
**Route**: `/receive`

**UI Elements**:
- Title: "Receive Payments"
- Large QR code (300x300px)
- Below: Public key (copyable)
- Instructions: "Share this QR code with customers or scan with any Stellar wallet"
- Optional: amount input (if user wants specific amount)

**QR Generation**:
```javascript
const qrPayload = `web+stellar:pay?destination=${publicKey}&amount=0&asset_code=xlm&memo_text=PAYMENT`;
return <QRCode value={qrPayload} size={300} />;
```

---

#### Screen 6: History (`/history`)
**Purpose**: View all categorized transactions  
**Route**: `/history` (optional)

**UI Elements**:
- Filter dropdown: "All Categories" / "Revenue" / "Rent" / etc.
- Date range selector (optional)
- Table/List:
  - Date | Amount | Category | Channel | Status | Stellar Link
  - Show "✓ Verified" badge if on-chain

---

### Core Hooks (React)

#### `useWallet()`
**Purpose**: Manage keypair, balance, Horizon connection  
**Returns**:
```typescript
{
  publicKey: string;
  isReady: boolean;
  balance: { xlm: number; php: number };
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
```

**Implementation**:
- Load keypair from localStorage (decrypt with PIN)
- Connect to Horizon API
- Poll balance every 5 seconds
- Handle errors gracefully

---

#### `useSorobanContract()`
**Purpose**: Invoke smart contract functions and listen to events  
**Returns**:
```typescript
{
  // Functions
  recordTransaction: (amount, channel) => Promise<tx_id>;
  tagTransaction: (tx_id, category_id) => Promise<void>;
  retagTransaction: (tx_id, new_cat_id, reason) => Promise<void>;
  createCategory: (cat_id, name) => Promise<void>;
  
  // Queries
  getTransaction: (tx_id) => Promise<Transaction>;
  getCategoryAssignment: (tx_id) => Promise<number>;
  getMerchantCategories: () => Promise<CustomCategory[]>;
  
  // Events
  onTransactionTagged: (callback) => unsubscribe;
  
  // State
  isLoading: boolean;
  error: string | null;
}
```

**Implementation**:
- Use `@stellar/stellar-sdk` to create contract invocation
- Sign transaction with merchant keypair
- Submit to Soroban RPC
- Poll events via Soroban RPC event stream

---

#### `useTransactionHistory()`
**Purpose**: Fetch transactions from Horizon + categorization from Soroban  
**Returns**:
```typescript
{
  transactions: Array<{
    tx_id: number;
    date: string;
    amount: number;
    channel: string;
    category_id?: number;
    category_name?: string;
    stellar_hash: string;
    verified: boolean;
  }>;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}
```

**Implementation**:
- Query Horizon: `GET /accounts/{publicKey}/transactions`
- For each transaction, query Soroban for category assignment
- Merge data locally
- Cache for 5 seconds

---

#### `usePDFExport()`
**Purpose**: Generate and download PDF audit report  
**Returns**:
```typescript
{
  generatePDF: (dateFrom, dateTo) => Promise<Blob>;
  downloadPDF: (dateFrom, dateTo, filename) => void;
  isLoading: boolean;
  error: string | null;
}
```

**Implementation**:
- Query transactions (use `useTransactionHistory`)
- Query Soroban events for retag history
- Build PDF structure
- Use jsPDF + html2canvas
- Return Blob for download

---

### Context: WalletContext

**Global State**:
```typescript
{
  // Auth
  publicKey: string | null;
  isSetup: boolean;
  
  // Balance
  balance: { xlm: number; php: number };
  lastUpdated: timestamp;
  
  // Transactions
  transactions: Transaction[];
  categories: CustomCategory[];
  categoryAssignments: Map<tx_id, category_id>;
  
  // UI
  darkMode: boolean;
}
```

**Methods**:
- `setupWallet(PIN)` - create keypair, encrypt, store
- `loadWallet(PIN)` - decrypt keypair from localStorage
- `logout()` - clear localStorage
- `refreshBalance()` - poll Horizon
- `refreshTransactions()` - poll Horizon + Soroban

---

## Part 3: Data Models & Storage

### localStorage Structure
```javascript
{
  'audsie.keystore': {
    publicKey: string,
    encryptedSecret: string, // AES encrypted
    pin_hash: string,        // hash(PIN + salt)
  },
  'audsie.merchant': {
    name: string,
    createdAt: timestamp,
  },
  'audsie.cache': {
    balance: number,
    balance_updated_at: timestamp,
    transactions: [...],
    transactions_updated_at: timestamp,
  }
}
```

### Soroban Storage

**Persistent Keys** (survive across invocations):
- `("merchant_profile", merchant_id)` → MerchantProfile
- `("transactions", merchant_id, tx_id)` → Transaction
- `("category_assignments", merchant_id, tx_id)` → category_id (u32)
- `("retagged_history", merchant_id, tx_id, timestamp_s)` → CategoryRetag
- `("custom_categories", merchant_id, category_id)` → CustomCategory

**Events** (queryable for audit trail):
- All events indexed by `merchant_id` for easy filtering

---

## Part 4: Integration Points

### Stellar Testnet Configuration
```javascript
const STELLAR_CONFIG = {
  network: 'testnet',
  horizon_url: 'https://horizon-testnet.stellar.org',
  soroban_rpc_url: 'https://soroban-testnet.stellar.org',
  passphrase: 'Test SDF Network ; September 2015',
  friendbot_url: 'https://friendbot.stellar.org',
  contract_id: 'C...', // deployed in Phase 1
  native_asset: 'native', // XLM
  xlm_to_php: 50,
};
```

### API Call Examples

**Horizon: Get Account Balance**
```bash
curl https://horizon-testnet.stellar.org/accounts/GBJC5TWU...
```

**Horizon: Get Transactions**
```bash
curl "https://horizon-testnet.stellar.org/accounts/GBJC5TWU.../transactions?limit=20&order=desc"
```

**Soroban: Invoke Contract Function**
```bash
soroban contract invoke \
  --id C... \
  --network testnet \
  --source merchant-keypair \
  -- \
  tag_transaction \
  --merchant_id GBJC5TWU... \
  --tx_id 1 \
  --category_id 101
```

**Soroban: Get Events**
```bash
curl -X POST https://soroban-testnet.stellar.org \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "getEvents",
    "params": {
      "filters": [{
        "topics": ["merchant", "GBJC5TWU..."]
      }]
    }
  }'
```

---

## Part 5: Error Codes & Handling

### Smart Contract Error Codes
```rust
pub enum AuditError {
    MerchantNotFound = 1,
    TransactionNotFound = 2,
    AlreadyTagged = 3,
    CategoryNotFound = 4,
    InvalidAmount = 5,
    Unauthorized = 6,
}
```

### Frontend Error Messages
| Error | User Message | Action |
|-------|--------------|--------|
| Network timeout | "Connection lost. Check your internet." | Retry |
| Soroban fails | "Blockchain error. Try again." | Retry |
| Keypair lost | "Wallet not found. Set up a new wallet?" | Setup |
| Invalid PIN | "Incorrect PIN. Try again." | Retry (max 3x) |
| Contract not found | "System error. Contact support." | Disable app |

---

## Part 6: Testing Checklist

### Smart Contract Tests (5)
- [ ] Happy path: record → tag → retag → verify
- [ ] Unauthorized caller fails
- [ ] Double-tagging fails
- [ ] Invalid category fails
- [ ] Event emission verified

### Frontend Tests (Manual E2E)
- [ ] Setup: Generate keypair, set PIN, verify storage
- [ ] Dashboard: Balance updates in real-time
- [ ] Ledger: Drag-and-drop triggers contract call
- [ ] Export: PDF generated with correct data
- [ ] Error cases: Network fails, contract fails, etc.

### Integration Tests
- [ ] Full flow: Setup → Receive → Categorize → Export (< 3 min)
- [ ] Mobile responsive (320px-430px)
- [ ] Stellar Explorer links clickable in PDF
- [ ] Lighthouse score 80+

---

## Next Steps

1. **Phase 0**: Execute setup checklist (1 hour)
2. **Phase 1**: Implement smart contract (4 hours) → START IMMEDIATELY
3. **Phase 2**: React app scaffolding (2 hours, parallel)
4. **Phase 3**: Implement 4 must-have screens (3 hours)
5. **Phase 4**: Integration & testing (3 hours)
6. **Phase 5**: Deployment (1.5 hours)
7. **Phase 6**: Demo preparation (2 hours)

---

**Status**: Ready for development  
**Approver**: Co-Founder  
**Last Updated**: 2026-05-21
