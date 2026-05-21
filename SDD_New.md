# Software Design Document — MSME Stellar Wallet & Audit Platform
## Hackathon MVP (Merged Edition)

**Version:** 1.0.0 — Hackathon Ready  
**Date:** 2026-05-21  
**Status:** Ready for Implementation  
**Track:** MSME & Commerce Tools · Financial Inclusion  

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Overview](#2-system-overview)
3. [MVP Scope](#3-mvp-scope)
4. [Architecture Overview](#4-architecture-overview)
5. [Component Design](#5-component-design)
   - 5.1 [Frontend Application (React)](#51-frontend-application-react)
   - 5.2 [Soroban Audit Contract (Rust)](#52-soroban-audit-contract-rust)
6. [Core Features](#6-core-features)
   - 6.1 [QR Code & Transaction Engine](#61-qr-code--transaction-engine)
   - 6.2 [On-Chain Categorization](#62-on-chain-categorization)
   - 6.3 [Audit Report Export](#63-audit-report-export)
7. [Data Models](#7-data-models)
8. [Stellar Integration](#8-stellar-integration)
9. [Security Considerations](#9-security-considerations)
10. [Deployment Plan](#10-deployment-plan)
11. [Open Questions](#11-open-questions)

---

## 1. Introduction

### 1.1 Problem Statement

Micro and Small Enterprises (MSMEs) in the Philippines lack a unified, auditable financial ledger. Merchants manually reconcile payments across fragmented channels, creating opacity and making formal credit applications impossible. The Stellar blockchain provides the infrastructure for a tamper-proof, public financial history — but existing wallets require blockchain expertise to operate.

### 1.2 Proposed Solution

**Audsie** — a browser-based wallet and bookkeeping platform anchored entirely on the Stellar network. Every transaction settles directly on the base layer, and all categorization/audit metadata is stored via Soroban smart contracts. This creates:

- **Zero backend required** — no central point of failure
- **Real-time settlement** — payments finalize in <5 seconds
- **Immutable audit trail** — every categorization change is logged on-chain
- **Portable financial identity** — all data is public and verifiable
- **PDF export** — merchants can print verified reports for banks or tax authorities

### 1.3 Target Users

| Segment | Employees | Examples |
|---|---|---|
| Micro Enterprise | 1–9 | Sari-sari stores, bakeries, online sellers |
| Small Enterprise | 10–99 | Wholesale distributors, boutique retail |

**MVP focus:** Micro Enterprises — specifically unbanked solo merchants.

---

## 2. System Overview

```
┌─────────────────────────────────────────────────────┐
│          Audsie Frontend (React/Web)                 │
│  Wallet · QR Generator · Transaction History        │
│  Drag-and-Drop Categorization · PDF Export          │
└────────────┬────────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────────┐
│              Stellar Network (Testnet)               │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  Base Layer (Stellar Ledger)                 │  │
│  │  • Wallet keypairs & balances                │  │
│  │  • Payment operations (XLM / PHPSC)          │  │
│  │  • Transaction settlement (~5 sec)           │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  Smart Contract Layer (Soroban)              │  │
│  │  • Audit Ledger Engine                       │  │
│  │  • Category Registry Module                  │  │
│  │  • Event logging for categorization changes  │  │
│  └──────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

**Key design decision:** All business logic lives on the blockchain. The frontend is a pure client-side application using `@stellar/stellar-sdk` and `@stellar/stellar-cli` (via WASM in the browser or local CLI during setup). No backend server, no database — only Stellar Horizon API and Soroban RPC for data access.

---

## 3. MVP Scope

### In Scope (Hackathon)

| Feature | Status |
|---|---|
| Merchant wallet creation (Stellar keypair) | ✅ |
| Static QR code generation (Stellar payment URI) | ✅ |
| Send/receive payments on Stellar testnet (XLM or PHPSC) | ✅ |
| Real-time balance updates from Horizon API | ✅ |
| Drag-and-drop transaction categorization | ✅ |
| On-chain category tagging (Soroban) | ✅ |
| Retag history & change audit logs | ✅ |
| Verified audit report (PDF export) | ✅ |
| Transaction history with Stellar Explorer links | ✅ |

### Out of Scope (Post-Hackathon)

| Feature | Reason |
|---|---|
| Mobile app (iOS/Android) | Browser MVP sufficient for demo |
| GCash / Maya / Bank API integration | Requires external partner APIs & legal agreements |
| Merchant-to-merchant payments (send flow) | Receive-only for MVP |
| Fiat on/off-ramp (XLM ↔ PHP cash out) | Requires anchor infrastructure |
| BSP VASP licensing | Mainnet regulatory requirement |
| Receipt OCR scanning | Out of hackathon timeline |

---

## 4. Architecture Overview

### 4.1 Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| Frontend | React 18 + TypeScript | Client-side only, no build server needed |
| State Management | Context API + React Query | Simple, no Redux bloat for MVP |
| Stellar SDK | `@stellar/stellar-sdk` v12 | Official Stellar JS library, comprehensive |
| Smart contracts | Rust + Soroban SDK | Stellar-native contract runtime |
| Contract deployment | Stellar CLI + Rust toolchain | Official tools, no additional infrastructure |
| Styling | Tailwind CSS | Rapid UI development, dark mode ready |
| PDF generation | jsPDF + html2canvas | Client-side PDF export, no server |
| Hosting | Vercel or Netlify (static) | Zero-config deploy, edge CDN |
| Stellar network | Testnet (Horizon + Soroban RPC) | Public, funded via Friendbot |

### 4.2 Data Flow

```
User Action (e.g., drag card to "Revenue")
    ↓
React event listener captures drag-and-drop
    ↓
Frontend builds smart contract invocation (Rust ABI)
    ↓
Frontend signs transaction with merchant keypair (in localStorage)
    ↓
Frontend submits to Soroban RPC endpoint
    ↓
Soroban executes contract, updates persistent storage
    ↓
Contract emits event (category change logged)
    ↓
Frontend polls Soroban RPC for event confirmation
    ↓
UI snaps card into place, shows "Synced ✓"
```

---

## 5. Component Design

### 5.1 Frontend Application (React)

#### Screens / Routes

| Screen | Route | Purpose |
|---|---|---|
| `WalletSetup` | `/setup` | Create keypair, display recovery phrase, fund via Friendbot |
| `Dashboard` | `/dashboard` | Balance, recent txs, action buttons |
| `SendPayment` | `/send` | Build QR code for static amount (receive-only MVP) |
| `ReceivePayment` | `/receive` | Display full-screen QR for merchant |
| `Ledger` | `/ledger` | Unsorted transaction cards (draggable) |
| `Categories` | `/categories` | Revenue, Rent, Supplies, etc. (drag targets) |
| `History` | `/history` | Filtered, categorized transaction list |
| `ExportReport` | `/export` | Generate & download PDF audit report |

#### Component Hierarchy

```
<App>
  ├── <Navigation />
  ├── <Routes>
  │   ├── <WalletSetup /> (creates keypair, stores in localStorage)
  │   ├── <Dashboard /> (balance from Horizon, recent txs)
  │   ├── <PaymentFlow />
  │   │   ├── <SendPayment />
  │   │   └── <ReceivePayment />
  │   ├── <BookkeepingView />
  │   │   ├── <UnsortedLedger /> (draggable cards)
  │   │   ├── <CategoryBuckets /> (drop targets)
  │   │   └── <RetagModal /> (reason text input)
  │   ├── <HistoryView /> (read-only, filtered)
  │   └── <ExportReport /> (PDF generation)
  └── <WalletContext /> (global keypair, balance, contract state)
```

#### Key Hooks

- `useWallet()` — access merchant keypair, balance, Horizon server connection
- `useSorobanContract()` — invoke `tag_transaction` / `retag_transaction`, listen for events
- `useTransactionHistory()` — fetch tx list from Horizon, decode Soroban events
- `usePDFExport()` — query Soroban event stream, build PDF structure

#### State Management

Minimal — React Context stores:
- Merchant keypair (public + secret, in localStorage with a PIN/password guard)
- Current balance (XLM / PHPSC from Horizon API)
- Unsorted transaction list (from Horizon)
- Category map (decoded from Soroban RPC events)

Real-time updates:
- Poll Horizon API every 5 seconds for new transactions
- Poll Soroban RPC every 2 seconds for categorization events

#### QR Code Behavior

Static QR embeds:
```
web+stellar:pay?destination={MERCHANT_PUBLIC_KEY}&amount={AMOUNT_XLM}&asset_code=xlm&memo_text={INVOICE_REF}
```

Example:
```
web+stellar:pay?destination=GBJC5TWU...&amount=10&asset_code=xlm&memo_text=INV-001
```

The QR is generated client-side via `qrcode.react` library. Scanning with any Stellar wallet app (e.g., Albedo, Freighter) or a custom Stellar payment handler allows the payer to confirm and submit directly from their phone.

### 5.2 Soroban Audit Contract (Rust)

#### Contract Structure

```rust
use soroban_sdk::{contract, contractimpl, Env, Symbol, Vec, IntoVal, FromVal};

pub struct TxRecord {
    pub merchant_id: Symbol,
    pub amount: i128,        // stroops
    pub channel: Symbol,     // "stellar"
    pub timestamp: u64,
}

pub struct CategoryAssignment {
    pub tx_id: u64,
    pub category_id: u32,
    pub timestamp: u64,
}

pub struct RetagLog {
    pub tx_id: u64,
    pub old_category: u32,
    pub new_category: u32,
    pub reason: Symbol,
    pub timestamp: u64,
}

#[contract]
pub struct AuditContract;

#[contractimpl]
impl AuditContract {
    /// Record a transaction (base layer payment)
    pub fn record_tx(
        env: Env,
        merchant_id: Symbol,
        amount: i128,
        channel: Symbol,
        timestamp: u64,
    ) -> u64 {
        // Increments a counter, stores record, emits event
        // Returns unique tx_id
    }

    /// Assign a category to a recorded transaction
    pub fn tag_transaction(
        env: Env,
        tx_id: u64,
        category_id: u32,
    ) -> Result<(), Symbol> {
        // Fails if tx_id already tagged (prevents double-tagging)
        // Stores category assignment, emits event
    }

    /// Re-categorize a transaction with reason & change audit
    pub fn retag_transaction(
        env: Env,
        tx_id: u64,
        new_category_id: u32,
        reason: Symbol,
    ) -> Result<(), Symbol> {
        // Retrieves old category, stores new, logs change
        // Emits detailed event with audit trail
    }

    /// Retrieve a single transaction record
    pub fn get_tx(env: Env, tx_id: u64) -> Result<TxRecord, Symbol> {
        // Reads from persistent storage
    }

    /// Retrieve category assignment for a transaction
    pub fn get_category(env: Env, tx_id: u64) -> Result<u32, Symbol> {
        // Reads category_id from persistent storage
    }
}
```

#### Event Types

The contract emits three event types, indexed by merchant public key:

1. **`transaction-recorded`**
   ```
   {
     tx_id: u64,
     merchant_id: Symbol,
     amount: i128,
     channel: Symbol,
     timestamp: u64
   }
   ```

2. **`transaction-tagged`**
   ```
   {
     tx_id: u64,
     category_id: u32,
     timestamp: u64
   }
   ```

3. **`transaction-retagged`**
   ```
   {
     tx_id: u64,
     old_category_id: u32,
     new_category_id: u32,
     reason: Symbol,
     timestamp: u64
   }
   ```

#### Storage Strategy

- **Persistent entries** keyed by `(merchant_id, tx_id)` store `TxRecord` structs
- **Persistent entries** keyed by `(merchant_id, tx_id)` store category assignments
- **Temporary counter** per merchant tracks next `tx_id`
- Events are emitted on every state change; off-chain indexers (or the frontend) reconstruct the full history

---

## 6. Core Features

### 6.1 QR Code & Transaction Engine

**Flow:**

1. Merchant loads `/receive`, sees their unique public key displayed
2. Frontend generates a `web+stellar:pay` QR code encoding the key + optional amount
3. Payer scans QR with a Stellar wallet app (Albedo, Freighter, etc.)
4. Payer reviews payment details and submits transaction
5. Stellar network reaches consensus (~5 seconds)
6. Transaction hash appears in Horizon API
7. Frontend polls Horizon, detects new incoming payment
8. Frontend calls `record_tx` on Soroban contract to anchor the transaction
9. Balance updates in real-time on merchant's dashboard

**QR Code Data:**
```
web+stellar:pay?destination=GBJC...&amount=10&asset_code=xlm&memo_text=INVOICE-001
```

If amount is omitted, the payer's wallet app prompts for the amount before submitting.

### 6.2 On-Chain Categorization

**User Experience:**

1. Merchant opens `/ledger` — sees untagged transaction cards
2. Available categories displayed as drop zones: Revenue, Rent, Supplies, Utilities, etc.
3. Merchant drags a card (e.g., 100 XLM) into "Revenue" bucket
4. Frontend shows loading spinner
5. Frontend calls `tag_transaction(tx_id=5, category_id=101)` via Soroban RPC
6. After confirmation, card snaps into place and category label appears
7. If merchant later drags it to "Other", a modal pops: "Why the change?"
8. Merchant types: "Customer refund"
9. Frontend calls `retag_transaction(tx_id=5, new_category_id=103, reason="Customer refund")`
10. Soroban stores the change and broadcasts event with full audit trail

**Category Mapping (Frontend Secret):**
```javascript
const categoryMap = {
  101: "Revenue",
  102: "Rent",
  103: "Supplies",
  104: "Utilities",
  105: "Other"
};
```

The mapping is never sent to the blockchain — only numeric IDs. This keeps business logic private while maintaining transparency.

### 6.3 Audit Report Export

**Process:**

1. Merchant opens `/export`
2. Frontend queries Soroban RPC for all events linked to merchant's public key
3. Frontend downloads:
   - `transaction-recorded` events (base payments)
   - `transaction-tagged` events (categorization)
   - `transaction-retagged` events (audit trail of changes)
4. Frontend locally reconstructs the ledger:
   ```javascript
   [
     {
       date: "2026-05-21",
       amount: 100,
       category: "Revenue",
       txHash: "a3f2...",
       stellarLink: "https://stellar.expert/explorer/testnet/tx/a3f2..."
     },
     ...
   ]
   ```
5. Frontend uses jsPDF to render a formatted PDF:
   - Title: "Audsie Verified Audit Report"
   - Merchant Name / Public Key
   - Date Range
   - Table: Date | Category | Amount | Tx Hash | Verification Link
   - Footer: "Report generated from immutable Stellar blockchain records"
6. PDF is downloaded to merchant's device

---

## 7. Data Models

### Soroban Contract Storage

**TxRecord (Persistent)**
```
Key:  ("txs", merchant_id, tx_id)
Value: { merchant_id, amount, channel, timestamp }
```

**CategoryAssignment (Persistent)**
```
Key:  ("categories", merchant_id, tx_id)
Value: category_id (u32)
```

**RetagLog (Events Only)**
```
Event: "transaction-retagged"
Data: { tx_id, old_category_id, new_category_id, reason, timestamp }
```

### Horizon API (Read-Only)

**Account Balances:**
```
GET https://horizon-testnet.stellar.org/accounts/{PUBLIC_KEY}
→ { balances: [ { asset_code: "native", balance: "100.0000000" } ] }
```

**Transaction History:**
```
GET https://horizon-testnet.stellar.org/accounts/{PUBLIC_KEY}/transactions
→ { records: [ { hash, amount, created_at, memo, source_account, ... } ] }
```

### Frontend Local Storage

```javascript
localStorage.setItem('audsie.keypair', JSON.stringify({
  publicKey: "GBJC...",
  secretKey: "SBXYZ...", // Encrypted via password
  name: "Sari-Sari Store"
}));

localStorage.setItem('audsie.categories', JSON.stringify({
  101: "Revenue",
  102: "Rent",
  ...
}));
```

---

## 8. Stellar Integration

### 8.1 Network Configuration

```
Network:        Testnet
Horizon API:    https://horizon-testnet.stellar.org
Soroban RPC:    https://soroban-testnet.stellar.org
Passphrase:     Test SDF Network ; September 2015
Funding:        Stellar Friendbot (https://friendbot.stellar.org?addr=...)
Asset (MVP):    native XLM
Asset (Demo):   PHPSC (custom testnet stablecoin, optional)
```

### 8.2 Keypair Management

- One keypair per merchant, generated locally in the browser via `Keypair.random()` from `@stellar/stellar-sdk`
- Public key is displayed (shareable, public by design)
- Secret key is encrypted and stored in browser localStorage with a user-set PIN/password
- Secret key never leaves the browser — all signing happens client-side
- **For demoing with external payments:** A separate service keypair can be pre-funded and used as an issuer (if minting a custom stablecoin), but is NOT the merchant's keypair

### 8.3 Transaction Submission (Base Layer)

Frontend (React) builds and signs a payment transaction:

```javascript
import { Keypair, TransactionBuilder, Operation, Networks, Asset } from '@stellar/stellar-sdk';

const merchant = Keypair.fromSecret(secretKey); // From localStorage
const horizon = new Horizon.Server('https://horizon-testnet.stellar.org');
const account = await horizon.loadAccount(merchant.publicKey());

const tx = new TransactionBuilder(account, {
  fee: '100',
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(Operation.payment({
    destination: payerPublicKey, // OR merchant's own key for self-test
    asset: Asset.native(),
    amount: '10.0',
  }))
  .setTimeout(30)
  .build();

tx.sign(merchant);
const result = await horizon.submitTransaction(tx);
console.log(result.hash); // → Passed to Soroban record_tx call
```

### 8.4 Soroban Invocation (Smart Contract Layer)

Frontend invokes the audit contract:

```javascript
import * as SorobanRpc from '@soroban-rpc/js';
import { Contract, xdr } from '@stellar/stellar-sdk';

const rpc = new SorobanRpc.Server('https://soroban-testnet.stellar.org');
const contract = new Contract(process.env.REACT_APP_CONTRACT_ID);

const merchant = Keypair.fromSecret(secretKey);
const account = await rpc.getAccount(merchant.publicKey());

const invokeTx = new TransactionBuilder(account, {
  fee: '100',
  networkPassphrase: Networks.TESTNET,
})
  .addOperation(contract.call(
    'record_tx',
    xdr.ScVal.scvSymbol('merchant_001'),
    xdr.ScVal.scvI128(...), // amount in stroops
    xdr.ScVal.scvSymbol('stellar'),
    xdr.ScVal.scvU64(Date.now() / 1000)
  ))
  .setTimeout(30)
  .build();

const prepared = await rpc.prepareTransaction(invokeTx);
prepared.sign(merchant);
const sendResult = await rpc.sendTransaction(prepared);
```

---

## 9. Security Considerations

| Concern | Mitigation |
|---|---|
| Secret key exposure in localStorage | Encrypt with user-set PIN; never console.log; use HTTPS only |
| XSS attacks on frontend | Content Security Policy (CSP) headers; sanitize inputs |
| QR spoofing | QR embeds full Stellar payment URI; payer wallet app verifies destination before signing |
| Replay attacks | Stellar network handles via sequence numbers; frontend uses idempotency keys |
| Unauthorized tagging | Soroban contract is immutable (no upgrade authority); state transitions are deterministic |
| Category mapping leakage | Mapping is frontend-only; blockchain only stores numeric IDs |
| Compromised Soroban RPC | Frontend validates contract responses; frontend can query multiple RPC endpoints for consensus |

---

## 10. Deployment Plan

### Phase 0 — Local Environment Setup (Day 1, ~1 hr)

- [ ] Install Stellar CLI, Rust toolchain (rustup), Node 18+
- [ ] Install Soroban CLI (`cargo install soroban-cli`)
- [ ] Create testnet keypairs via Friendbot
- [ ] Fund test merchant keypair with ~100 XLM

### Phase 1 — Soroban Contract (Day 1, ~2 hrs)

- [ ] Scaffold contract: `soroban contract init audsie_audit`
- [ ] Implement `record_tx`, `tag_transaction`, `retag_transaction`, event emission
- [ ] Write unit tests (Soroban test framework)
- [ ] Build WASM: `stellar contract build`
- [ ] Deploy to testnet, record `CONTRACT_ID` in `.env`

### Phase 2 — Frontend Setup (Day 1, ~1.5 hrs)

- [ ] Create React app: `npx create-vite audsie --template react`
- [ ] Install dependencies: `@stellar/stellar-sdk`, `@soroban-rpc/js`, `jspdf`, `qrcode.react`, `react-dnd`
- [ ] Set up `.env`: `REACT_APP_CONTRACT_ID`, RPC endpoints
- [ ] Implement `WalletContext` hook, Horizon API wrapper, Soroban RPC wrapper

### Phase 3 — Core Features (Day 2, ~4 hrs)

- [ ] Implement `WalletSetup` screen (keypair generation, Friendbot funding)
- [ ] Implement `SendPayment` / `ReceivePayment` screens (QR generation)
- [ ] Implement `BookkeepingView` (drag-and-drop, categorization)
- [ ] Implement `ExportReport` (PDF generation from Soroban events)

### Phase 4 — Integration & Polish (Day 2, ~2 hrs)

- [ ] Wire screens together, test end-to-end flow
- [ ] Test contract invocations on testnet
- [ ] Verify PDF export contains correct data
- [ ] Deploy frontend to Vercel/Netlify

### Phase 5 — Demo Prep (Day 2–3, ~1 hr)

- [ ] Seed testnet with 5–10 demo transactions
- [ ] Verify Stellar Explorer links work live
- [ ] Record backup video demonstrating full flow
- [ ] Write quick demo script

### Environment Variables

**Frontend (`frontend/.env.local`)**
```
REACT_APP_CONTRACT_ID=CXXX...
REACT_APP_HORIZON_URL=https://horizon-testnet.stellar.org
REACT_APP_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
REACT_APP_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
```

**Contract (during deployment)**
```
NETWORK=testnet
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
```

---

## 11. Open Questions

| # | Question | Priority |
|---|---|---|
| 1 | Should categories be hardcoded (Revenue, Rent, etc.) or customizable per merchant? | High |
| 2 | Should the frontend support multiple merchants (multi-account), or single-merchant for MVP? | High |
| 3 | For demo purposes, should we pre-seed the contract with test transactions, or rely on live submissions during the pitch? | Medium |
| 4 | Should the PDF export include a QR code linking to the Stellar Expert page for verification? | Medium |
| 5 | Post-hackathon: Migrate to mainnet, add GCash/Maya integrations, on-chain credit scoring? | Low |

---

**Status:** Ready for implementation. Begin with Phase 1 (Soroban contract) to establish the data layer; then Phase 2 (Frontend) to build the UI. Phases 3–4 can run in parallel.
