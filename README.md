# Audsie - SME Blockchain Wallet with Soroban

**Version:** 0.1.0  
**Status:** MVP - Ready for Testnet Deployment  
**Built with:** Rust (Soroban), React + Vite, Tailwind CSS, TypeScript  

---

## Overview

Audsie is an audit-ready transaction wallet for SMEs, powered by Stellar's Soroban smart contracts. Every transaction is recorded immutably on-chain, providing cryptographic proof of business activity for compliance, auditing, and financial transparency.

**Key Features:**
- ✅ Wallet connection via Stellar (Freighter, Albedo, etc.)
- ✅ Transaction recording on-chain via Soroban smart contract
- ✅ Drag-and-drop categorization with on-chain proofs
- ✅ Real-time audit log from blockchain events
- ✅ PDF/CSV export for tax filing and audits
- ✅ Mobile-responsive UI (Tailwind CSS)
- ✅ No centralized database — blockchain is the source of truth

---

## Project Structure

```
audsie/
├── contract/                    # Soroban smart contract (Rust)
│   ├── src/lib.rs             # Contract implementation
│   ├── Cargo.toml             # Rust dependencies
│   └── target/wasm32-unknown-unknown/
│       └── release/audsie_contract.wasm  # Deployable artifact
├── frontend/                    # React web app
│   ├── src/
│   │   ├── App.tsx            # Root component, state management
│   │   ├── main.tsx           # Entry point
│   │   ├── components/        # UI components
│   │   │   ├── Dashboard/     # Dashboard screen
│   │   │   ├── Ledger/        # Ledger workspace
│   │   │   ├── Export/        # Export/reporting
│   │   │   └── Auth/          # Login screen
│   │   ├── hooks/             # Custom React hooks
│   │   │   └── useSoroban.ts  # Soroban contract API wrapper
│   │   ├── context/           # React context
│   │   │   └── WalletContext.tsx  # Wallet connection state
│   │   └── utils/             # Utilities
│   │       └── stellar.ts     # Stellar SDK setup
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── .env.example               # Environment variables template
├── README.md                  # This file
├── DEVELOPMENT_STATUS.md      # Project phase tracking
├── E2E_TEST_GUIDE.md         # End-to-end test scenarios
├── DEMO_SCRIPT.md            # Demo walkthrough with timing
└── MOBILE_RESPONSIVENESS_REPORT.md  # Mobile validation

```

---

## Prerequisites

### System Requirements
- **Node.js:** v18+ (for frontend)
- **Rust:** 1.70+ (for smart contract)
- **Cargo:** Latest (via rustup)
- **Stellar CLI:** v20+ (for contract deployment)

### Accounts & Keys
- **Stellar Testnet Account:** Funded with minimum 50 XLM
  - Get free XLM: https://developers.stellar.org/docs/testnet/stellar-testnet-faucet
  - Fund with: `stellar account fund [public-key] --network testnet`
- **Wallet Extension:** Freighter, Albedo, or Stellar Web Wallet
  - https://freighter.app/ (recommended)

### Optional
- Stellar Expert for transaction viewing: https://testnet.stellar.expert/

---

## Installation

### 1. Clone Repository
```bash
git clone https://github.com/your-org/audsie.git
cd audsie
```

### 2. Setup Smart Contract

```bash
cd contract

# Build contract in release mode
cargo build --release

# Build WASM for deployment
cargo build --target wasm32-unknown-unknown --release

# Verify build succeeded
ls -la target/wasm32-unknown-unknown/release/audsie_contract.wasm
```

### 3. Setup Frontend

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp ../.env.example .env

# Update .env with your values (see Configuration section)
# nano .env  (or edit in your editor)

# Build frontend
npm run build

# Verify build succeeded
ls -la dist/
```

---

## Configuration

### Environment Variables

Create `frontend/.env` file:

```env
# Stellar Configuration
VITE_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
VITE_NETWORK_PASSPHRASE=Test SDF Network ; May 2015

# Smart Contract
VITE_CONTRACT_ID=CBGMXHMPTMQGYBSPDNMEWQ2AM4XCYYWGB74HH3XJMFUJLLXHVQVPG53L
# ^ Update after deploying your contract

# Merchant Account (for initialization)
VITE_MERCHANT_SECRET=SBXXXXXXXXXXX
# ^ Your Stellar secret key (keep private!)

# Display Settings
VITE_XLM_TO_PHP_RATE=50
```

### Obtaining Values

**VITE_MERCHANT_SECRET:**
```bash
# If using Stellar CLI with existing account
stellar keys list
```

**VITE_CONTRACT_ID:**
- Set after deploying contract (see Deployment section)
- Or use test contract ID if deploying to others' environment

---

## Running Locally

### Development Mode

```bash
cd frontend

# Start Vite dev server (hot reload)
npm run dev

# Output:
#  VITE v5.4.21  ready in XXX ms
#  ➜  Local:   http://localhost:5173/
```

Visit **http://localhost:5173** in browser

### Production Build

```bash
# Build optimized bundle
npm run build

# Preview production build locally
npm run preview
```

---

## Smart Contract Deployment

### 1. Compile WASM

```bash
cd contract
cargo build --target wasm32-unknown-unknown --release
```

### 2. Deploy with Stellar CLI

```bash
# Set testnet network
stellar network use testnet

# Deploy contract
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/audsie_contract.wasm \
  --source-account [your-public-key]

# Output:
# Contract ID: CBGMXHMPTMQGYBSPDNMEWQ2AM4XCYYWGB74HH3XJMFUJLLXHVQVPG53L
# Transaction: XXXXXXX (submitted to network)
```

### 3. Initialize Contract

```bash
# Via Stellar CLI
stellar contract invoke \
  --contract-id CBGMXHMPTMQGYBSPDNMEWQ2AM4XCYYWGB74HH3XJMFUJLLXHVQVPG53L \
  --source-account [your-public-key] \
  -- initialize_merchant \
  --merchant [your-public-key]
```

Or let the frontend auto-initialize on first wallet connection.

### 4. Update Frontend .env

```env
VITE_CONTRACT_ID=CBGMXHMPTMQGYBSPDNMEWQ2AM4XCYYWGB74HH3XJMFUJLLXHVQVPG53L
```

---

## Frontend Deployment (Vercel)

### 1. Prepare for Deployment

```bash
cd frontend

# Ensure build is successful
npm run build

# No errors should appear
```

### 2. Deploy to Vercel

**Option A: CLI**
```bash
npm install -g vercel
vercel deploy --prod
```

**Option B: GitHub Integration**
1. Push code to GitHub: `git push origin main`
2. Connect repository to Vercel: https://vercel.com/new
3. Import project, select `frontend/` as root
4. Set environment variables (from .env)
5. Deploy

### 3. Update DNS (if using custom domain)

```
CNAME: [your-project].vercel.app
```

---

## Usage

### For Merchants

1. **Connect Wallet**
   - Click "Login" button
   - Select wallet provider (Freighter recommended)
   - Approve connection

2. **Record Transactions**
   - Navigate to Ledger tab
   - Fill "Create new transaction" form
   - Click "Add Transaction"
   - Transaction recorded on-chain

3. **Categorize Transactions**
   - Drag uncategorized transaction to category bucket
   - Or create custom category first
   - Tags recorded on-chain

4. **View Audit Log**
   - All on-chain events visible on right side of Ledger
   - Shows timestamps and descriptions
   - Syncs automatically

5. **Export Reports**
   - Click Export tab
   - Download PDF (for audits) or CSV (for accounting software)
   - Send to accountant or upload to regulatory system

### For Auditors

1. **Access Reports**
   - Merchant provides CSV or PDF export
   - Or view live ledger if merchant grants access link

2. **Verify on-chain**
   - Copy contract ID and transaction IDs
   - Verify on Stellar Explorer: https://testnet.stellar.expert/

3. **Confirm Immutability**
   - All events signed by Soroban contract
   - No modification possible without new event

---

## Testing

### Run E2E Tests Manually

Follow [E2E_TEST_GUIDE.md](./E2E_TEST_GUIDE.md) for comprehensive test scenarios:

- Scenario 1: Wallet Connection & Initialization
- Scenario 2: Record Transaction
- Scenario 3: Tag Transaction
- Scenario 4: Create Custom Category
- Scenario 5: Export Reports
- Scenario 6: Sync On-Chain Ledger
- Scenario 7: Mobile Responsiveness

### Check Mobile Responsiveness

See [MOBILE_RESPONSIVENESS_REPORT.md](./MOBILE_RESPONSIVENESS_REPORT.md) for:
- Viewport testing (iPhone 12, iPad, Desktop)
- Touch target sizes
- Responsive layout validation

### Validate Build

```bash
# Frontend
npm run build  # Should complete with no errors

# Contract
cargo build --target wasm32-unknown-unknown --release
# Should produce: target/wasm32-unknown-unknown/release/audsie_contract.wasm
```

---

## Architecture

### Smart Contract (Soroban)

```
initialize_merchant(merchant_id) → MerchantProfile
record_transaction(amount, channel) → TransactionID
tag_transaction(tx_id, category_id) → void (publishes event)
create_category(category_id, name) → void (publishes event)
get_transaction(tx_id) → Transaction
get_category(category_id) → CustomCategory
get_custom_category(category_id) → CustomCategory

Events:
- merchant-initialized
- transaction-recorded
- transaction-tagged
- transaction-retagged
- category-created
```

### Frontend Architecture

```
App.tsx
├── State Management (React hooks)
│   ├── transactions: LedgerTransaction[]
│   ├── categories: LedgerCategory[]
│   ├── auditEvents: LedgerEvent[]
│   └── sorobanStatus: string
├── useSoroban() hook
│   └── Contract API wrappers
├── WalletContext
│   └── Wallet connection + public key
└── Components
    ├── Dashboard (stats, balance)
    ├── Ledger (drag-drop, categorization)
    └── Export (PDF/CSV generation)
```

### Data Flow

```
Frontend                  RPC                     Contract
------                    ---                     --------
1. Connect wallet ------>
2. Initialize merchant -------> simulate/submit -----> write state
3. Record transaction ---------> simulate/submit -----> publish event
4. Get events <-------- getEvents() <----- queries contract logs
5. Display UI <-------- parse & normalize
```

---

## API Reference

### Soroban Contract Methods

#### `initialize_merchant(merchant_id: Address) → Result<MerchantProfile, Error>`
Initializes merchant on-chain.

**Input:**
- `merchant_id`: Stellar public key

**Output:**
- Success: MerchantProfile with initialized state
- Error: "Merchant already initialized"

**Event:** `merchant-initialized`

---

#### `record_transaction(amount: u64, channel: String) → Result<u32, Error>`
Records a new transaction.

**Input:**
- `amount`: XLM amount (in stroops, 1 XLM = 10^7 stroops)
- `channel`: Channel name (e.g., "Mobile", "POS", "Bank")

**Output:**
- Success: Transaction ID (u32)
- Error: "Merchant not initialized"

**Event:** `transaction-recorded`

---

#### `tag_transaction(tx_id: u32, category_id: u32) → Result<(), Error>`
Tags a transaction with a category.

**Input:**
- `tx_id`: Transaction ID
- `category_id`: Category ID

**Output:**
- Success: void
- Error: "Transaction not found" or "Category not found"

**Event:** `transaction-tagged`

---

#### `create_category(category_id: u32, name: String) → Result<(), Error>`
Creates a custom category.

**Input:**
- `category_id`: Unique ID (u32)
- `name`: Category name

**Output:**
- Success: void
- Error: "Category already exists"

**Event:** `category-created`

---

### Frontend Hooks

#### `useSoroban()`
React hook for contract interaction.

**Methods:**
```typescript
const {
  initializeMerchant,
  recordTransaction,
  tagTransaction,
  retagTransaction,
  createCategory,
  getTransaction,
  getCategory,
  getCustomCategory,
  getTransactionCount,
  getEvents,
} = useSoroban();
```

**Example:**
```typescript
const result = await recordTransaction(
  publicKey,
  amount,
  channel,
  timestamp,
  simulate
);

// result: {
//   status: "submitted" | "success" | "simulated",
//   transactionId?: number,
//   error?: string
// }
```

---

## Troubleshooting

### Frontend Build Fails

**Error:** `Cannot find module 'stellar-sdk'`
```bash
cd frontend
npm install
npm run build
```

**Error:** `VITE_CONTRACT_ID not found`
```bash
# Update .env with contract ID
echo "VITE_CONTRACT_ID=CBGM..." >> .env
npm run build
```

### Contract Deployment Fails

**Error:** `Error: Soroban RPC server error`
- Check Stellar RPC URL is accessible
- Verify account has sufficient XLM
- Try different testnet RPC: https://soroban-testnet.stellar.org

**Error:** `Error: Account not found`
- Fund account at: https://developers.stellar.org/docs/testnet/stellar-testnet-faucet

### Wallet Connection Fails

**Error:** `User rejected connection`
- Try different wallet extension
- Clear browser cache and retry

**Error:** `No wallet found`
- Install Freighter: https://freighter.app/
- Or other Stellar-compatible wallet

### Transactions Not Appearing

**Issue:** Recorded transactions don't appear in ledger
- Click "Sync on-chain ledger" button to refresh
- Check Soroban status for errors
- Verify contract ID in .env matches deployed address

**Issue:** Events not showing in AuditLog
- Wait 3-5 seconds for RPC to index events
- Check browser console for errors
- Verify VITE_SOROBAN_RPC_URL is correct

---

## Performance Metrics

| Operation | Typical Duration | Notes |
|-----------|------------------|-------|
| Wallet connection | 1-2s | Depends on wallet UI |
| Transaction record | 2-3s | Soroban network time |
| Transaction tag | 2-3s | Includes publishing event |
| Ledger sync | 3-5s | Fetches all chain data |
| PDF export (50 tx) | 1-2s | Client-side generation |
| Page load | <3s | With caching |

**Target:** 99% of operations complete in < 5 seconds

---

## Security Considerations

### Private Keys
- ✅ Never stored on Audsie servers
- ✅ Managed by Stellar wallet extension (client-side only)
- ✅ Each transaction requires manual approval in wallet

### Transaction Integrity
- ✅ Every transaction signed by merchant's keypair
- ✅ Soroban smart contract enforces business rules
- ✅ On-chain events are immutable

### Data Privacy
- ⚠️ Transaction amounts are visible on-chain (by design)
- ⚠️ To privacy-enable: use payment channels or Layer 2 in future
- ⚠️ Merchant public key is pseudonymous until linked to KYC

---

## Roadmap (Future Phases)

### Phase 2: Multi-Merchant & Organizations
- Support multiple employees per merchant
- Approval workflows (e.g., CFO approval required)
- Batch operations

### Phase 3: Offline Support
- Queue transactions while offline
- Sync when connection restored
- Reduce reliance on Soroban RPC

### Phase 4: Mobile App
- Native iOS/Android apps (React Native)
- Biometric authentication
- Improved touch UI for drag-drop

### Phase 5: Advanced Reporting
- Tax calculations (automatic filing preparation)
- Integration with accounting software (QuickBooks, Wave)
- Multi-year analysis and trending

### Phase 6: Regulatory Compliance
- Automated AML/KYC checks
- Regulatory reporting exports
- Audit log certification (digital signature)

---

## Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

**Code Style:**
- TypeScript: Follow ESLint config in `frontend/.eslintrc`
- Rust: Run `cargo fmt` before committing
- Tests: Include tests for new features

---

## License

MIT License — See LICENSE file for details

---

## Support

**Documentation:**
- [E2E Test Guide](./E2E_TEST_GUIDE.md) — Testing procedures
- [Demo Script](./DEMO_SCRIPT.md) — Live demo walkthrough
- [Mobile Report](./MOBILE_RESPONSIVENESS_REPORT.md) — Mobile validation
- [Development Status](./DEVELOPMENT_STATUS.md) — Phase tracking

**Community:**
- Issues: GitHub Issues (for bugs and features)
- Discussions: GitHub Discussions (for questions)
- Email: support@audsie.app (for urgent issues)

**Resources:**
- Stellar Docs: https://developers.stellar.org/
- Soroban Docs: https://developers.stellar.org/docs/build/smart-contracts
- React Docs: https://react.dev/

---

## Acknowledgments

Built with:
- [Stellar](https://www.stellar.org/) — Open-source blockchain platform
- [Soroban SDK](https://github.com/stellar/rs-soroban-sdk) — Smart contract framework
- [React](https://react.dev/) — UI framework
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [TypeScript](https://www.typescriptlang.org/) — Type safety

---

**Last Updated:** 2026-05-21  
**Maintained By:** Audsie Team  
**Status:** ✅ MVP Ready for Testnet

