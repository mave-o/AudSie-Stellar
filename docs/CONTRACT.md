# Smart Contract API — Audsie Soroban Contract

## Overview

The Audsie Soroban smart contract manages an immutable audit ledger for merchant transactions. All state is stored on-chain and publicly verifiable.

**Network:** Stellar Testnet  
**Language:** Rust (Soroban SDK)  
**Gas Cost:** ~500–1,000 stroops per operation

---

## Core Functions

### `record_tx`

Record a new transaction on-chain.

**Signature:**
```rust
pub fn record_tx(
    env: Env,
    merchant_id: Symbol,
    amount: i128,        // stroops
    channel: Symbol,     // "gcash", "maya", "cash", "bank", "stellar"
    timestamp: u64,      // Unix timestamp
) -> u64               // Returns: unique transaction ID
```

**Example (TypeScript):**
```typescript
import { sorobanUtils } from './utils/soroban';

const result = await sorobanUtils.recordTransaction(
  'merchant_001',
  1_000_000,  // 0.1 XLM in stroops
  'stellar',
  Math.floor(Date.now() / 1000),
  merchantSecretKey
);
// Returns: { txHash: 'a3f2bc9d...', ledger: 12345 }
```

**Returns:**
- Transaction ID (incremented counter per merchant)

**Events:**
```
{
  topic: "txrec",
  data: (merchant_id, tx_id, amount, channel, timestamp)
}
```

---

### `tag_transaction`

Assign a category to a transaction (e.g., Revenue, Supplies).

**Signature:**
```rust
pub fn tag_transaction(
    env: Env,
    merchant_id: Symbol,
    tx_id: u64,
    category_id: u32,    // 101=Revenue, 102=Rent, etc.
) -> Result<(), Symbol> // Error: already_tagged, not_found, etc.
```

**Example:**
```typescript
const result = await sorobanUtils.tagTransaction(
  'merchant_001',
  1,          // tx_id from record_tx
  101,        // category_id: Revenue
  merchantSecretKey
);
```

**Errors:**
- `"notfnd"` — Transaction doesn't exist
- `"tagged"` — Transaction already tagged (can't tag twice)
- `"err"` — General contract error

**Events:**
```
{
  topic: "tagd",
  data: (merchant_id, tx_id, category_id)
}
```

---

### `retag_transaction`

Re-categorize a transaction with audit trail.

**Signature:**
```rust
pub fn retag_transaction(
    env: Env,
    merchant_id: Symbol,
    tx_id: u64,
    new_category_id: u32,
    reason: Symbol,      // "refund", "correction", "recategorization", etc.
) -> Result<(), Symbol>
```

**Example:**
```typescript
const result = await sorobanUtils.retagTransaction(
  'merchant_001',
  1,          // tx_id
  103,        // new_category_id: Other
  'refund',   // reason
  merchantSecretKey
);
```

**Creates:**
- New category assignment (overwrites old)
- Audit log entry (old_category, new_category, reason, timestamp)
- Event for indexers

**Events:**
```
{
  topic: "retag",
  data: (merchant_id, tx_id, old_category_id, new_category_id, reason)
}
```

---

### `get_tx`

Retrieve a transaction record.

**Signature:**
```rust
pub fn get_tx(
    env: Env,
    merchant_id: Symbol,
    tx_id: u64,
) -> Result<TxRecord, Symbol>

pub struct TxRecord {
    pub merchant_id: Symbol,
    pub amount: i128,
    pub channel: Symbol,
    pub timestamp: u64,
}
```

**Example:**
```typescript
const tx = await sorobanUtils.getTransaction(
  'merchant_001',
  1,
  merchantSecretKey
);
// Returns: { merchant_id, amount, channel, timestamp }
```

**Returns:** Full transaction record or error if not found.

---

### `get_category`

Retrieve the current category for a transaction.

**Signature:**
```rust
pub fn get_category(
    env: Env,
    merchant_id: Symbol,
    tx_id: u64,
) -> Result<u32, Symbol>
```

**Example:**
```typescript
const categoryId = await sorobanUtils.getCategory(
  'merchant_001',
  1,
  merchantSecretKey
);
// Returns: 101 (Revenue)
```

**Returns:** Category ID or error if not categorized.

---

### `get_tx_count`

Get total transaction count for a merchant.

**Signature:**
```rust
pub fn get_tx_count(
    env: Env,
    merchant_id: Symbol,
) -> u64
```

**Example:**
```typescript
const count = await sorobanUtils.getTxCount('merchant_001');
// Returns: 42 (merchant has 42 transactions)
```

**Returns:** Number of transactions recorded.

---

### `get_merchant_txs`

Retrieve the last N transactions for a merchant (paginated).

**Signature:**
```rust
pub fn get_merchant_txs(
    env: Env,
    merchant_id: Symbol,
    max_txs: u32,       // Max results (e.g., 20)
) -> Vec<(u64, i128, Symbol, u64)>
// Returns: Vec of (tx_id, amount, channel, timestamp)
```

**Example:**
```typescript
const txs = await sorobanUtils.getMerchantTransactions(
  'merchant_001',
  20  // Last 20 transactions
);
// Returns: [(1, 1000000, "stellar", 1700000000), ...]
```

**Returns:** Vector of tuples with tx_id, amount, channel, timestamp.

---

## Data Models

### Transaction Record

```rust
pub struct TxRecord {
    pub merchant_id: Symbol,      // e.g., "merchant_001"
    pub amount: i128,             // in stroops (1 XLM = 10M stroops)
    pub channel: Symbol,          // "gcash", "maya", "cash", "bank", "stellar"
    pub timestamp: u64,           // Unix timestamp (seconds)
}
```

### Category Assignment

```rust
pub struct CategoryAssignment {
    pub tx_id: u64,               // Transaction ID
    pub category_id: u32,         // 101=Revenue, 102=Rent, 103=Supplies, etc.
    pub timestamp: u64,           // Assignment timestamp
}
```

### Retag Log

Stored as tuple (old_category_id, new_category_id, reason, timestamp) in persistent storage.

---

## Storage Layout

| Key | Value | Type |
|---|---|---|
| `("cnt", merchant_id)` | Next tx_id counter | u64 |
| `("tx", merchant_id, tx_id)` | TxRecord | Struct |
| `("cat", merchant_id, tx_id)` | Category ID | u32 |
| `("log", merchant_id, tx_id)` | Retag history | Tuple |

---

## Category Mapping (Frontend)

Categories are numeric IDs on-chain; meaning is assigned client-side:

```typescript
const categoryMap = {
  101: "Revenue",
  102: "Rent",
  103: "Supplies",
  104: "Utilities",
  105: "Other",
  // Add more as needed
};
```

---

## Event Types

### `txrec` — Transaction Recorded

```
Topic: "txrec"
Data: (merchant_id: Symbol, tx_id: u64, amount: i128, channel: Symbol, timestamp: u64)
```

Emitted when `record_tx()` is called.

### `tagd` — Transaction Tagged

```
Topic: "tagd"
Data: (merchant_id: Symbol, tx_id: u64, category_id: u32)
```

Emitted when `tag_transaction()` is called.

### `retag` — Transaction Retagged

```
Topic: "retag"
Data: (merchant_id: Symbol, tx_id: u64, old_category_id: u32, new_category_id: u32, reason: Symbol)
```

Emitted when `retag_transaction()` is called.

---

## Error Codes

| Code | Meaning |
|---|---|
| `"notfnd"` | Transaction or resource not found |
| `"tagged"` | Transaction already categorized (can't tag twice) |
| `"nocat"` | Transaction has no category assigned |
| `"err"` | Generic contract error |

---

## Gas Costs (Testnet Estimates)

| Operation | Stroops |
|---|---|
| `record_tx` | 500–800 |
| `tag_transaction` | 300–500 |
| `retag_transaction` | 400–600 |
| `get_tx` | 100–200 (read-only) |
| `get_category` | 100–200 (read-only) |
| `get_tx_count` | 100–150 (read-only) |

*Note: Actual costs vary based on network congestion and data size.*

---

## Usage Example (Full Flow)

```typescript
import { Keypair } from '@stellar/stellar-sdk';
import { sorobanUtils } from './utils/soroban';

// 1. Create merchant account
const merchantKeypair = Keypair.random();
console.log('Merchant:', merchantKeypair.publicKey());

// 2. Record transaction
const recordTx = await sorobanUtils.recordTransaction(
  'merchant_001',
  100_000_000,  // 10 XLM
  'stellar',
  Math.floor(Date.now() / 1000),
  merchantKeypair.secret()
);
console.log('Transaction recorded:', recordTx.txHash);

// 3. Tag as Revenue
const tagTx = await sorobanUtils.tagTransaction(
  'merchant_001',
  1,            // tx_id from recordTx
  101,          // Revenue
  merchantKeypair.secret()
);
console.log('Tagged as:', 101);

// 4. Retag as Other (with reason)
const retagTx = await sorobanUtils.retagTransaction(
  'merchant_001',
  1,
  105,          // Other
  'wrong_category',
  merchantKeypair.secret()
);
console.log('Retagged:', retagTx.txHash);

// 5. Retrieve transaction
const tx = await sorobanUtils.getTransaction(
  'merchant_001',
  1,
  merchantKeypair.secret()
);
console.log('Transaction:', tx);

// 6. Get transaction count
const count = await sorobanUtils.getTxCount('merchant_001');
console.log('Total transactions:', count);
```

---

## Testing

Run contract tests:

```bash
cd contract
cargo test

# Expected output:
# test test_record_and_retrieve ... ok
# test test_categorization ... ok
# test test_retag_transaction ... ok
# test test_multiple_transactions ... ok
# test test_tx_count ... ok
#
# test result: ok. 5 passed
```

---

## Stellar Expert Explorer

View contract on testnet:

```
https://stellar.expert/explorer/testnet/contract/{CONTRACT_ID}
```

View contract operations:

```
https://stellar.expert/explorer/testnet/contract/{CONTRACT_ID}/operations
```

---

## Limitations & Future Improvements

### Current MVP
- Single category per transaction (no multi-tagging)
- No transaction expiry or archive
- No merchant permissions (all data public on-chain)
- Linear gas cost scaling with transaction count

### Post-MVP (Roadmap)
- Multi-category tagging per transaction
- Batch transaction recording (reduce gas cost)
- Merchant groups / shared ledgers
- Privacy layer (encrypted merchant IDs)
- Advanced audit queries (GraphQL)

---

**Last Updated:** 2026-05-21  
**Contract Version:** 0.1.0
