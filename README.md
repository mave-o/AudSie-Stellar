# Audsie — MSME Stellar Wallet & Audit Platform

![Audsie](./docs/banner.png)

## Overview

**Audsie** is a blockchain-backed financial ledger platform for Filipino micro-merchants. It enables small business owners to:

- 📱 Create a Stellar wallet with just a phone number (OTP)
- 💳 Receive payments across multiple channels (cash, GCash, Maya, bank transfers)
- 📊 View real-time balance and transaction history
- 🔐 Anchor transactions to the Stellar blockchain (immutable audit trail)
- 📄 Export BIR-ready audit reports (PDF)
- 💰 Build credit history for formal loan applications

### Problem We Solve

85% of Filipino MSMEs are unbanked or underbanked. They manually reconcile payments from fragmented channels with zero visibility into cash flow, making it impossible to access formal credit. Result: They turn to predatory informal lenders at 20–50% monthly interest.

**Audsie** creates a tamper-proof, blockchain-anchored financial ledger that serves as proof of income for credit applications.

### Live Demo

**Testnet MVP:** [https://audsie-testnet.vercel.app](https://audsie-testnet.vercel.app) *(Coming soon)*

---

## Quick Start (Development)

### Prerequisites

- **Node.js** 18+
- **Rust** 1.70+
- **Soroban CLI**: `cargo install soroban-cli`
- **Git**

### Setup (5 minutes)

```bash
# 1. Clone the repo
git clone https://github.com/yourname/audsie.git
cd audsie

# 2. Create testnet keypairs
stellar keys generate --name backend-dev
stellar keys generate --name merchant-test

# 3. Fund them via Friendbot
BACKEND_KEY=$(stellar keys show backend-dev --publicKey)
MERCHANT_KEY=$(stellar keys show merchant-test --publicKey)

curl "https://friendbot.stellar.org?addr=$BACKEND_KEY"
curl "https://friendbot.stellar.org?addr=$MERCHANT_KEY"

# 4. Setup smart contract
cd contract
stellar contract build
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/audsie_audit.wasm \
  --source backend-dev \
  --network testnet
# Save CONTRACT_ID from output

# 5. Setup frontend
cd ../frontend
cp .env.local.example .env.local
# Edit .env.local and paste CONTRACT_ID

npm install
npm run dev
# Open http://localhost:5173
```

---

## Project Structure

```
audsie/
├── contract/                    # Soroban smart contract (Rust)
│   ├── src/lib.rs             # Contract implementation
│   ├── Cargo.toml
│   └── tests/                 # Unit tests
│
├── frontend/                   # React web app
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── context/           # Global state (WalletContext)
│   │   ├── utils/             # Stellar & Soroban utilities
│   │   ├── pages/             # Screen components
│   │   └── App.tsx            # Main app
│   ├── package.json
│   ├── vite.config.ts
│   └── .env.local.example
│
├── backend/                    # (Optional) Node.js backend
│   └── README.md              # Backend setup instructions
│
├── docs/                       # Documentation
│   ├── API.md                 # API reference
│   ├── DEPLOYMENT.md          # Deployment guide
│   ├── ARCHITECTURE.md        # System design
│   └── DEMO_FLOW.md           # 3-minute demo script
│
├── README.md                   # This file
├── .gitignore
└── plan.md                     # Development plan
```

---

## Core Features

### 1. Wallet Creation (30 seconds)
- Enter phone number → receive OTP
- System generates Stellar keypair server-side (no blockchain knowledge needed)
- Wallet funded with testnet XLM via Friendbot

### 2. QR Code Generation (10 seconds)
- Generate QR Ph code (BSP-compliant, EMVCo standard)
- Display on screen or print for physical store
- Customers scan with any Stellar wallet app

### 3. Multi-Channel Payments (Real-time)
- Record payments from cash, GCash, Maya, bank transfers
- Auto-anchor to Stellar blockchain
- Real-time balance updates

### 4. Transaction Anchoring (5-10 seconds)
- Each transaction recorded on Soroban smart contract
- Creates cryptographic proof: `Merchant ID + Amount + Timestamp + Tx Hash`
- Immutable audit trail (can't be edited, deleted, or falsified)

### 5. Audit Report Export (PDF, <10 seconds)
- Query all transactions from Soroban
- Generate BIR-ready PDF with Stellar Expert links
- Show proof of income for banks/tax authorities

---

## Technology Stack

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React 18 + TypeScript + Vite | Fast, mobile-optimized, Stellar SDK support |
| **State** | Context API + Zustand | Simple, no overhead for MVP |
| **Blockchain** | Stellar + Soroban (Rust) | Purpose-built for payments, low fees |
| **Database** | None (client-side) | Hackathon MVP: everything on-chain |
| **Styling** | Tailwind CSS | Rapid development, dark mode ready |
| **Hosting** | Vercel (frontend) | Zero-config deploy, edge CDN |
| **Network** | Stellar Testnet | Public, free, funded via Friendbot |

---

## MVP Demo Flow (3 minutes)

```
[0:00–0:30] Signup & Wallet Creation
  → Enter merchant name
  → Generate keypair
  → Fund via Friendbot
  → See balance: "50 XLM (₱2,500)"

[0:30–1:00] QR Code Generation
  → Click "Receive Payment"
  → Display QR code
  → Customer scans with wallet app

[1:00–1:30] Payment Recording
  → Payer sends 100 XLM
  → Anchored to Soroban contract
  → UI shows: "Verified ✓ Stellar Expert link"

[1:30–2:00] Transaction History
  → View all transactions with categories
  → Click to verify on Stellar Explorer
  → Show Stellar Expert proof

[2:00–2:30] Export Report
  → Select date range
  → Generate PDF
  → Download: "Audsie_AuditReport_Maria_20260521.pdf"

[2:30–3:00] Recap
  → "In 3 minutes, I created a blockchain-backed ledger!"
```

---

## API Reference

### Frontend SDK (Stellar + Soroban)

#### `stellarUtils.createKeypair()`
Generate a random Stellar keypair.

```typescript
import { stellarUtils } from './utils/stellar';

const keypair = stellarUtils.createKeypair();
console.log(keypair.publicKey()); // GBJC5TWU...
```

#### `stellarUtils.getBalance(publicKey)`
Fetch account balance from Horizon API.

```typescript
const balance = await stellarUtils.getBalance('GBJC5TWU...');
console.log(balance); // "100.0000000" (XLM)
```

#### `stellarUtils.fundAccountViaFriendbot(publicKey)`
Fund testnet account with 10,000 XLM.

```typescript
const success = await stellarUtils.fundAccountViaFriendbot('GBJC5TWU...');
```

#### `sorobanUtils.recordTransaction(...)`
Anchor a transaction to the smart contract.

```typescript
import { sorobanUtils } from './utils/soroban';

const result = await sorobanUtils.recordTransaction(
  'merchant_001',  // merchantId
  100_000_000,     // amount (stroops)
  'stellar',       // channel
  Math.floor(Date.now() / 1000), // timestamp
  'SBXYZ...'       // merchant secret key
);
// Returns: { txHash: 'a3f2bc9d...', ledger: 12345 }
```

### Smart Contract (Soroban)

See [docs/CONTRACT.md](./docs/CONTRACT.md) for full contract API.

---

## Deployment

### Deploy to Testnet (15 minutes)

See [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for step-by-step instructions.

Quick summary:
```bash
# 1. Build contract
cd contract && stellar contract build

# 2. Deploy contract
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/audsie_audit.wasm \
  --source backend-dev \
  --network testnet

# 3. Deploy frontend to Vercel
cd ../frontend
npm run build
vercel deploy --prod
```

---

## Testing

### Run Contract Tests
```bash
cd contract
cargo test
# Expected: all 5 tests pass
```

### Run Frontend Tests (coming soon)
```bash
cd frontend
npm test
```

---

## Troubleshooting

### Problem: "Contract not found on testnet"
- Check CONTRACT_ID is correct in `.env.local`
- Verify contract was deployed: `stellar contract info --id CXXX... --network testnet`

### Problem: "Account balance not updating"
- Click "Refresh" button in dashboard
- Wait 5-10 seconds for network to settle

### Problem: "QR code not scanning"
- Make sure the merchant public key is correct
- Try with a different Stellar wallet app (Albedo, Freighter, etc.)

### Problem: "Transaction stuck on 'Pending'"
- Wait up to 30 seconds for network confirmation
- Check Stellar Expert explorer: https://stellar.expert/explorer/testnet

---

## Security Considerations

| Concern | Mitigation |
|---|---|
| Secret key exposure | Encrypted in browser localStorage with user PIN |
| XSS attacks | Content Security Policy (CSP) headers, input sanitization |
| QR spoofing | Payer wallet verifies destination before signing |
| Replay attacks | Stellar sequence numbers prevent this |
| Contract bugs | Immutable contract, all functions deterministic |
| Malicious RPC | Frontend validates responses, can use multiple RPC endpoints |

---

## Roadmap

### MVP (Hackathon, Now)
- ✅ Wallet creation (OTP)
- ✅ QR code generation
- ✅ Transaction recording
- ✅ On-chain anchoring (Soroban)
- ✅ Balance display
- ✅ Transaction history
- ✅ Audit report export (PDF)
- ✅ Testnet deployment

### Phase 2 (Weeks 2–4)
- 🔄 GCash/Maya API integration
- 🔄 Receipt OCR scanning
- 🔄 Mobile app (React Native)
- 🔄 Category auto-tagging (ML)

### Phase 3 (Month 2)
- 🔄 Mainnet migration
- 🔄 On-ramp infrastructure (XLM ↔ PHP)
- 🔄 Credit scoring engine
- 🔄 Lender integration API

### Phase 4+ (Months 3+)
- 🔄 BIR tax filing automation
- 🔄 BSP VASP licensing
- 🔄 Multi-merchant management
- 🔄 Payroll & expense tracking

---

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## License

MIT License — see [LICENSE](./LICENSE) for details.

---

## Contact

- **Email**: team@audsie.ph
- **Twitter**: [@AudsieWallet](https://twitter.com/AudsieWallet)
- **Discord**: [Join our community](https://discord.gg/audsie)

---

## Acknowledgments

Built with ❤️ for Filipino MSMEs.

Powered by **Stellar** and **Soroban** 🌟

---

## Disclaimer

**Audsie MVP is running on Stellar Testnet. No real money is involved.**

This is a hackathon project. For production use (mainnet), regulatory compliance (KYC/AML, BSP licensing) is required.

---

**Last Updated:** 2026-05-21  
**Version:** 0.1.0 (Hackathon MVP)
