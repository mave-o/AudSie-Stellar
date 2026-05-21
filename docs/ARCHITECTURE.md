# Architecture Overview

## System Design

```
┌──────────────────────────────────────────────────────┐
│            Audsie MVP Architecture                    │
└──────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│          React App (Browser / Web)                   │
│  • Wallet Setup & Display                           │
│  • QR Code Generation                               │
│  • Transaction Ledger (Drag-Drop Categorization)    │
│  • PDF Export                                       │
│  • Balance Display                                  │
└─────────────────────┬───────────────────────────────┘
                      │
         ┌────────────┴────────────┐
         │                         │
    ┌────▼──────────┐    ┌─────────▼────────┐
    │ Stellar SDK   │    │  Soroban RPC    │
    │ (HTTPS)       │    │  (HTTPS)         │
    └────┬──────────┘    └─────────┬────────┘
         │                         │
    ┌────▼─────────────────────────▼─────────┐
    │      Stellar Testnet Network             │
    │                                          │
    │  ┌─────────────────────────────────┐   │
    │  │  Base Layer (Horizon API)       │   │
    │  │  • Account balances             │   │
    │  │  • Keypair management           │   │
    │  │  • Payment operations           │   │
    │  │  • 5-second settlement          │   │
    │  └─────────────────────────────────┘   │
    │                                          │
    │  ┌─────────────────────────────────┐   │
    │  │  Smart Contract Layer (Soroban) │   │
    │  │  • Audit Ledger Engine          │   │
    │  │  • Transaction Records          │   │
    │  │  • Categorization Logic         │   │
    │  │  • Event Logging                │   │
    │  │  • Immutable State              │   │
    │  └─────────────────────────────────┘   │
    │                                          │
    └──────────────────────────────────────────┘
         │                        │
    ┌────▼────┐          ┌────────▼─────┐
    │Stellar  │          │ Stellar      │
    │Expert   │          │ Expert API   │
    │Explorer │          │ (Indexer)    │
    └─────────┘          └──────────────┘
         │
    ┌────▼───────────────┐
    │ Public Verification │
    │ (Anyone can audit)  │
    └─────────────────────┘
```

---

## Data Flow

### Transaction Recording Flow

```
1. Merchant receives payment (cash, GCash, etc.)
   ↓
2. Frontend detects payment via Horizon API polling
   ↓
3. Frontend calls sorobanUtils.recordTransaction()
   ↓
4. Soroban contract `record_tx()` is invoked
   ↓
5. Contract stores TxRecord in persistent storage
   ↓
6. Contract emits "txrec" event
   ↓
7. Frontend receives event confirmation
   ↓
8. UI updates: "Transaction ₱1,000 verified ✓"
   ↓
9. Stellar Expert link appears for verification
```

### Categorization Flow

```
1. Merchant sees untagged transaction in Ledger screen
   ↓
2. Merchant drags card to "Revenue" bucket
   ↓
3. Frontend calls sorobanUtils.tagTransaction()
   ↓
4. Soroban contract `tag_transaction()` is invoked
   ↓
5. Contract stores category assignment
   ↓
6. Contract emits "tagd" event
   ↓
7. Frontend receives event confirmation
   ↓
8. Card snaps into place, marked with category
```

### Audit Report Export Flow

```
1. Merchant clicks "Export Report"
   ↓
2. Frontend queries Soroban RPC for all events
   ↓
3. Frontend downloads:
   - txrec events (all transactions)
   - tagd events (categorizations)
   - retag events (change history)
   ↓
4. Frontend reconstructs ledger locally:
   [
     { date, amount, category, txHash, verified },
     ...
   ]
   ↓
5. Frontend uses jsPDF to render PDF
   ↓
6. PDF saved to device: "Audsie_AuditReport_Maria_20260521.pdf"
```

---

## Component Architecture

```
App
├── WalletProvider
│   └── AppContent
│       ├── Navigation
│       └── Tab Views
│           ├── DashboardScreen
│           │   └── useWallet()
│           │   └── stellarUtils.getBalance()
│           │
│           ├── WalletSetupScreen
│           │   └── stellarUtils.createKeypair()
│           │   └── stellarUtils.fundAccountViaFriendbot()
│           │
│           ├── ReceivePaymentScreen
│           │   └── QRCodeSVG (qrcode.react)
│           │   └── web+stellar:pay URI
│           │
│           ├── TransactionHistoryScreen
│           │   └── stellarUtils.getTransactionHistory()
│           │   └── stellarUtils.getExplorerUrl()
│           │
│           └── ExportReportScreen
│               └── generateAuditReportPDF()
│               └── jsPDF
```

---

## Storage Strategy

### Browser LocalStorage

```javascript
localStorage.audsie.keypair = {
  publicKey: "GBJC5TWU...",
  secretKey: "SBXYZ..." // Encrypted
}

localStorage.audsie.merchantName = "Maria's Store"

localStorage.audsie.categories = {
  101: "Revenue",
  102: "Rent",
  ...
}
```

### Soroban Contract Storage (Persistent)

```
Persistent Storage:
  ("cnt", merchant_id) → u64 (transaction counter)
  ("tx", merchant_id, tx_id) → TxRecord
  ("cat", merchant_id, tx_id) → u32 (category_id)
  ("log", merchant_id, tx_id) → (old_cat, new_cat, reason, timestamp)
```

### Event Stream (Indexable)

All state changes emit events:
- `txrec` — Transaction recorded
- `tagd` — Transaction tagged
- `retag` — Transaction retagged

Events are immutable and publicly queryable via Stellar Expert / Soroban RPC.

---

## Security Boundaries

```
┌──────────────────────────────────────────────────────┐
│             PUBLIC (On-Chain)                         │
│                                                      │
│  • Contract code (immutable)                         │
│  • All transactions (TxRecords)                      │
│  • All events (categorization history)              │
│  • Merchant public keys (shareable)                 │
└──────────────────────────────────────────────────────┘
         ▲
         │ Observable by anyone
         │
    ┌────┴────────────────────────────────────────┐
    │          PRIVATE (Client-Side)              │
    │                                             │
    │  • Merchant secret keys (encrypted)        │
    │  • Category mapping (frontend-only logic)   │
    │  • Browser localStoragedata                │
    │  • UI state                                │
    └─────────────────────────────────────────────┘
```

---

## Scalability & Performance

### Frontend Optimization

- **Bundle Size:** <500 KB gzipped (Vite build)
- **Lighthouse Score:** 85+ (PWA optimized)
- **Load Time:** <2.5s on 4G
- **Memory:** <50 MB (React + Stellar SDK)

### Contract Optimization

- **Storage:** Each transaction uses ~200 bytes persistent storage
- **Gas Cost:** 500–800 stroops per transaction (~$0.00005 USD equivalent)
- **Throughput:** Can handle 1,000+ transactions per merchant

### Network Optimization

- **Horizon API:** ~5 sec to fetch account balance
- **Soroban RPC:** ~10 sec per contract invocation
- **Polling Interval:** 5 seconds (configurable)
- **Caching:** React Query + localStorage

---

## Deployment Architecture (Vercel)

```
┌────────────────────────────────────────────┐
│          Vercel CDN (Global Edge)          │
│                                            │
│  ┌──────────────────────────────────────┐ │
│  │  Audsie Frontend                     │ │
│  │  • React app (SPA)                  │ │
│  │  • Cached on 300+ edge servers      │ │
│  │  • Auto-deployed on git push        │ │
│  │  • HTTPS + HTTP/2                   │ │
│  └──────────────────────────────────────┘ │
└──────────────┬───────────────────────────┘
               │ HTTPS
    ┌──────────▼──────────┐
    │  Stellar Testnet    │
    │  (Public Network)   │
    │                     │
    │  • Horizon API      │
    │  • Soroban RPC      │
    │  • Contract(s)      │
    └─────────────────────┘
```

---

## Failure Scenarios & Recovery

| Scenario | Impact | Recovery |
|---|---|---|
| User loses secret key | Can't sign transactions | Use Stellar Account Recovery (future feature) |
| Horizon API down | Can't fetch balance | Show cached balance; retry in 5 sec |
| Soroban RPC down | Can't anchor transactions | Queue locally; retry when RPC recovers |
| Contract bug discovered | Potential data loss | Deploy new contract version; migrate state |
| Merchant deletes browser data | Loses keypair & history | Recover from Stellar blockchain (public) |
| Network partition | No settlement for 30+ sec | Stellar handles consensus automatically |

---

## Future Scalability (Post-MVP)

### Layer 2 Considerations

- **Stellar Soroban Scaling:** Native batching (multiple txs in one invocation)
- **Off-Chain Queuing:** Backend server for payment aggregation
- **Caching Layer:** Redis for hot data (balances, recent txs)
- **GraphQL API:** Efficient data querying instead of REST

### Mainnet Migration

```
MVP (Testnet)              →   Production (Mainnet)
├── XLM                    →   XLM + PHPSC (stablecoin)
├── Friendbot funding      →   On-ramp infrastructure
├── Manual entry           →   GCash/Maya API integration
├── Client-side keys       →   Managed keys (optional)
└── No KYC/AML            →   Full BSP compliance
```

---

## Monitoring & Analytics

### Frontend Metrics

- User signup rate
- QR scan success rate
- Transaction volume
- Export report usage
- Feature adoption

### Contract Metrics

- Transaction recording latency
- Categorization frequency
- Retag history volume
- Gas costs

### Network Metrics

- Stellar Expert verification links clicked
- Explorer page load time
- Horizon API response time

---

## Security Audit Checklist

- [ ] Contract code reviewed (internal)
- [ ] Contract tested on testnet (5+ tests passing)
- [ ] Secret keys encrypted in localStorage
- [ ] HTTPS enforced (Vercel auto-handles)
- [ ] CSP headers configured
- [ ] No hardcoded secrets in frontend
- [ ] Input sanitization on all user fields
- [ ] Rate limiting on API calls (future)
- [ ] Regular dependency updates (npm audit)

---

**Last Updated:** 2026-05-21  
**Version:** 0.1.0 (Hackathon MVP)
