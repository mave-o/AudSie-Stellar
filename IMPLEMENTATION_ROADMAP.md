# Audsie MVP Implementation Roadmap
## Co-Founder Development Guide (Spec-Driven)

**Date:** 2026-05-21  
**Target Completion:** 17-19 hours (aggressive but achievable)  
**Track:** MSME & Commerce Tools  
**Status:** Ready to Execute  

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Critical Decisions (MUST RESOLVE)](#critical-decisions-must-resolve)
3. [Phase Breakdown & Checkpoints](#phase-breakdown--checkpoints)
4. [Risk Register & Mitigations](#risk-register--mitigations)
5. [Definition of Done](#definition-of-done)
6. [Demo Script](#demo-script)

---

## Executive Summary

### What We're Building
A **zero-backend, browser-based MSME wallet** anchored entirely on Stellar Testnet with on-chain transaction categorization. Merchant signs up → receives wallet → generates QR → receives payment → categorizes via drag-and-drop → exports PDF audit report.

### MVP Scope (Strict)
✅ Auth: Phone number (OTP via SMS) OR offline (localStorage keypair)  
✅ Wallet: Stellar keypair generation (server-side OR client-side)  
✅ QR: Static payment URI (Stellar payment protocol)  
✅ Receive: Incoming payments recorded via Horizon polling  
✅ Categorization: Drag-and-drop → on-chain via Soroban  
✅ Export: PDF with transaction history + verification links  
✅ Verification: Clickable links to Stellar Expert  

❌ NOT in MVP:
- GCash/Maya API (use manual entry simulator)
- Fiat on/off-ramp
- Mobile app (web only)
- Merchant sends (receive-only)
- Receipt OCR
- Hierarchical categories (flat list only)

### Timeline Breakdown
| Phase | Duration | Owner | Start | Deliverable |
|-------|----------|-------|-------|-------------|
| Phase 0: Setup | 1h | Dev | Now | Project structure, Stellar accounts, tools verified |
| Phase 1: Smart Contract | 4h | Dev | +0h (immediate) | Contract deployed to testnet, tests pass |
| Phase 2: Frontend Scaffold | 2h | Dev | +1h (parallel) | React app boilerplate, context setup |
| Phase 3: Frontend Features | 3h | Dev | +4h (after contract) | All screens, Soroban integration complete |
| Phase 4: Integration & Testing | 3h | Dev | +7h | E2E flow working, bugs fixed |
| Phase 5: Deployment | 1.5h | Dev | +10h | Contract & frontend live on testnet |
| Phase 6: Demo Preparation | 2h | Dev | +11.5h | Video recorded, pitch ready |
| **Buffer** | **3h** | Dev | Ongoing | Debugging, unexpected blockers |
| **TOTAL** | **~19.5h** | | | Testnet MVP ready for judges |

---

## Critical Decisions (MUST RESOLVE)

### Decision 1: Backend vs. Offline
**Question**: Use Supabase for auth or go fully offline?

**Option A: Offline-First (RECOMMENDED for MVP)**
- ✅ Zero backend needed
- ✅ Faster development (skip Supabase setup)
- ✅ Merchant keypair stored in localStorage (encrypted with PIN)
- ✅ Better demo story ("no servers!")
- ❌ No account recovery if merchant loses device
- ❌ QR code tied to specific browser/device

**Option B: Supabase (more "production-like")**
- ✅ Account recovery possible
- ✅ Multiple device support
- ❌ Requires Supabase setup & SQL migrations
- ❌ Slower development
- ❌ Additional infrastructure to manage during demo

**DECISION: Go Offline-First for MVP** (can add Supabase in v0.2)

---

### Decision 2: Category Structure
**Question**: How many default categories? Customizable?

**Spec**: Revenue, Rent, Supplies, Utilities, Other (5 categories)

**Category IDs (Hard-coded):**
```javascript
const CATEGORIES = {
  101: { name: "Revenue", icon: "trending-up", color: "#10B981" },
  102: { name: "Rent", icon: "home", color: "#EF4444" },
  103: { name: "Supplies", icon: "shopping-cart", color: "#F59E0B" },
  104: { name: "Utilities", icon: "zap", color: "#3B82F6" },
  105: { name: "Other", icon: "help-circle", color: "#6B7280" }
};
```

**Post-MVP**: Allow merchants to add custom categories (requires contract upgrade)

**DECISION: Hard-code 5 categories as above**

---

### Decision 3: Exchange Rate Display
**Question**: Show XLM, convert to PHP, or both?

**Option A: Show XLM only**
- ✅ No rate dependency; always accurate
- ❌ Less intuitive for Filipino merchants ("What's an XLM worth?")

**Option B: Show both XLM and PHP**
- ✅ More user-friendly
- ❌ Requires API call (CoinGecko) or hardcoded rate (inaccurate)

**Option C: Hardcode 1 XLM = ₱50**
- ✅ Simple, consistent for demo
- ❌ Inaccurate (real rate ~₱40-65)

**DECISION: Show both; hardcode 1 XLM = ₱50 for MVP** (add real API in v0.2)

---

### Decision 4: Transaction Recording
**Question**: How do test transactions get created?

**Option A: Manual entry only**
- ✅ Simple for MVP
- ❌ User has to manually create each test transaction (slow demo)

**Option B: Batch import from test CSV**
- ✅ Realistic for demo (pre-load 10 transactions)
- ✅ Faster demo flow
- ❌ Slightly more code

**Option C: Random generator ("Generate test transactions")**
- ✅ Very fast demo
- ❌ Unrealistic UX

**DECISION: Implement batch import from test CSV** (include sample CSV in repo)

---

### Decision 5: Keypair Storage & Recovery
**Question**: Where is merchant keypair stored? How to recover if lost?

**MVP Approach:**
- Keypair stored in localStorage (plain OR encrypted with PIN)
- No recovery mechanism (merchant must back up manually)
- Security warning in UX: "Store your recovery phrase safely"
- Recovery phrase NOT generated (Keypair only)

**DECISION: Store in localStorage, encrypted with simple password hash** (PIN re-entry on app load)

---

## Phase Breakdown & Checkpoints

### Phase 0: Pre-Development Setup (1 hour)

**Objectives:**
- [ ] Verify Rust + Soroban CLI installed
- [ ] Create project directory structure
- [ ] Generate and fund Stellar testnet accounts
- [ ] Initialize Git repo
- [ ] Create environment file

**Actions:**
```bash
# 1. Check Rust (should already be installed)
rustc --version
cargo --version
soroban --version

# 2. Create project structure
mkdir -p audsie
cd audsie
mkdir -p contract/src frontend backend docs
git init

# 3. Generate test accounts
soroban keys generate --name backend
soroban keys generate --name merchant

# 4. Fund via Friendbot
# (Copy public keys and fund at https://friendbot.stellar.org)

# 5. Create .env
cat > .env << EOF
STELLAR_NETWORK=testnet
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NETWORK_PASSPHRASE=Test SDF Network ; September 2015

# Test merchant keypair (funding address)
TEST_MERCHANT_SECRET=SBXXX...
TEST_MERCHANT_PUBLIC=GXXX...

# Exchange rate
XLM_TO_PHP=50

# Frontend
VITE_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
EOF

git add .
git commit -m "Initial setup: project structure and environment"
```

**Checkpoint:** 
- [ ] `soroban --version` outputs version
- [ ] Stellar account has 10,000 XLM via Friendbot
- [ ] `.env` file created with all keys

---

### Phase 1: Soroban Audit Contract (4 hours) ⚠️ CRITICAL PATH

**Objectives:**
- [ ] Write Rust smart contract with transaction recording and categorization
- [ ] Implement event emission for audit trail
- [ ] Write unit tests (5 test cases)
- [ ] Build to WASM
- [ ] Deploy to Stellar testnet

**Contract Responsibilities:**
1. `record_tx(merchant_id, amount, channel, timestamp)` → returns `tx_id`
2. `tag_transaction(tx_id, category_id)` → stores category (immutable)
3. `retag_transaction(tx_id, new_category_id, reason)` → updates category + logs change
4. Event emission: `transaction-recorded`, `transaction-tagged`, `transaction-retagged`

**Timeline Breakdown (4 hours):**
- 1h: Contract skeleton + data structures
- 1h: Implement core logic + events
- 1h: Write tests + fix bugs
- 1h: Build WASM + deploy to testnet

**Success Criteria:**
- [ ] Contract compiles: `cargo build --release --target wasm32-unknown-unknown`
- [ ] Tests pass: `cargo test` (5/5 passing)
- [ ] Deployed to testnet; contract ID obtained
- [ ] Can invoke via Soroban CLI: `soroban contract invoke --id <CONTRACT_ID> --network testnet -- ...`

**Key File:** `contract/src/lib.rs`

---

### Phase 2: Frontend Scaffolding (2 hours, runs in parallel with Phase 1)

**Objectives:**
- [ ] Create React app with Vite
- [ ] Set up TypeScript, Tailwind CSS
- [ ] Create project structure (screens, hooks, context)
- [ ] Set up Stellar SDK and Soroban SDK imports

**Timeline Breakdown (2 hours):**
- 30min: `npm create vite@latest frontend -- --template react`
- 30min: Install dependencies, set up Tailwind
- 30min: Create folder structure + boilerplate context
- 30min: Verify Stellar SDK imports work

**Commands:**
```bash
cd frontend
npm create vite@latest . -- --template react
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Install Stellar SDK
npm install @stellar/stellar-sdk

# Install other deps
npm install axios zustand react-dnd react-dnd-html5-backend qrcode.react jspdf html2canvas
```

**Folder Structure:**
```
frontend/
├── src/
│   ├── components/
│   │   ├── Auth/
│   │   ├── Dashboard/
│   │   ├── Ledger/
│   │   ├── History/
│   │   ├── Export/
│   │   └── Common/
│   ├── hooks/
│   │   ├── useWallet.ts
│   │   ├── useSoroban.ts
│   │   ├── useTransactionHistory.ts
│   │   └── usePDFExport.ts
│   ├── context/
│   │   └── WalletContext.tsx
│   ├── utils/
│   │   ├── stellar.ts
│   │   └── formatting.ts
│   ├── App.tsx
│   └── main.tsx
└── package.json
```

**Success Criteria:**
- [ ] `npm run dev` starts dev server on localhost:5173
- [ ] No TypeScript errors
- [ ] Tailwind CSS working (add test class to App.tsx)

---

### Phase 3: Frontend Features (3 hours, starts after Phase 1)

**Part A: Authentication & Wallet Setup (45 min)**
- [ ] Screen: `/setup` - Display keypair, show recovery phrase, PIN setup
- [ ] Store keypair in localStorage (encrypted with PIN)
- [ ] Fund wallet via Friendbot (testnet)

**Part B: Dashboard (45 min)**
- [ ] Screen: `/dashboard` - Display balance, recent transactions
- [ ] Poll Horizon API for balance updates (every 5 seconds)
- [ ] Show balance in both XLM and PHP

**Part C: QR Generation & Receive (30 min)**
- [ ] Screen: `/receive` - Generate QR code for merchant's public key
- [ ] Display QR code in large, scannable format
- [ ] Show merchant public key for manual entry

**Part D: Ledger Categorization (60 min)**
- [ ] Screen: `/ledger` - Show untagged transactions as draggable cards
- [ ] Implement drag-and-drop to category buckets (using `react-dnd`)
- [ ] Call Soroban `tag_transaction` on drop
- [ ] Show loading state and "Synced ✓" confirmation

**Part E: Transaction History (30 min)**
- [ ] Screen: `/history` - Show all transactions with category labels
- [ ] Clickable Stellar Explorer links
- [ ] Filter by category dropdown

**Part F: PDF Export (30 min)**
- [ ] Screen: `/export` - Generate PDF audit report
- [ ] Query Soroban events to reconstruct categorization history
- [ ] Use jsPDF to render table
- [ ] Include Stellar Explorer links in PDF
- [ ] Download PDF to device

**Ongoing: Stellar SDK Integration**
- Hook: `useWallet()` - manage keypair, balance, Horizon connection
- Hook: `useSoroban()` - invoke contract functions, listen for events
- Context: `WalletContext` - global state (keypair, balance, categories)

**Success Criteria:**
- [ ] All 6 screens render without errors
- [ ] Drag-and-drop categorization works
- [ ] Soroban contract is invoked successfully
- [ ] PDF export generates correctly
- [ ] Stellar Explorer links are clickable

---

### Phase 4: Integration & Testing (3 hours)

**Objectives:**
- [ ] Wire up all components (contract ↔ frontend)
- [ ] Test full E2E flow: signup → QR → payment → categorize → export
- [ ] Handle error cases (network fails, contract fails, etc.)

**E2E Test Flow:**
1. **Setup**: Merchant creates account, gets keypair, funds wallet
2. **QR**: Merchant generates QR code, shares with payer
3. **Payment**: Payer scans QR, sends 10 XLM to merchant (manual on testnet)
4. **Record**: Frontend polls Horizon, detects incoming payment
5. **Anchor**: Frontend calls `record_tx` on Soroban contract
6. **Categorize**: Merchant drags transaction to "Revenue" category
7. **Sync**: Frontend calls `tag_transaction` on contract, receives confirmation
8. **Export**: Merchant clicks Export, PDF downloads with transaction + verification link
9. **Verify**: Click Stellar Expert link → see transaction on-chain

**Error Handling:**
- [ ] Soroban contract call fails → show error, allow retry
- [ ] Horizon API timeout → show "Syncing..." then last cached state
- [ ] Network disconnects during categorization → queue locally, retry on reconnect

**Testing Checklist:**
- [ ] Happy path works end-to-end
- [ ] Error paths are handled gracefully
- [ ] UI is responsive on mobile (320px-430px)
- [ ] Stellar Explorer links work
- [ ] PDF is readable and links are clickable

**Success Criteria:**
- [ ] Full E2E flow completes in < 5 minutes
- [ ] No console errors
- [ ] All user actions are intuitive

---

### Phase 5: Deployment (1.5 hours)

**Objectives:**
- [ ] Deploy smart contract to Stellar testnet (if not already done in Phase 1)
- [ ] Deploy frontend to Vercel
- [ ] Configure environment variables
- [ ] Test live deployment

**Steps:**
```bash
# 1. Smart contract already deployed in Phase 1
# Verify contract ID is in .env

# 2. Deploy frontend to Vercel
cd frontend
npm run build
# Connect to Vercel account and deploy
# vercel --prod

# 3. Set environment variables in Vercel dashboard:
# - VITE_SOROBAN_RPC_URL
# - VITE_HORIZON_URL

# 4. Test live deployment
# Open https://audsie-mvp.vercel.app
```

**Success Criteria:**
- [ ] Frontend loads at Vercel URL
- [ ] All API calls hit testnet endpoints
- [ ] E2E flow works on live deployment

---

### Phase 6: Demo Preparation (2 hours)

**Objectives:**
- [ ] Create detailed demo script with exact timing
- [ ] Record demo video (optional, for judges)
- [ ] Prepare pitch deck
- [ ] Document all keypairs/contract IDs

**Demo Script (Target: < 3 minutes)**
```
[00:00] "Welcome to Audsie, a blockchain wallet for Filipino merchants"
[00:30] Merchant signup: Enter phone number, verify OTP
[01:00] System creates wallet, shows balance (10 XLM = ₱500)
[01:30] Generate QR code for receiving payments
[02:00] [Pre-recorded] Payer scans QR, sends 10 XLM
[02:10] Incoming payment detected, balance updates to 20 XLM
[02:30] Drag transaction to "Revenue" category (on-chain anchored)
[02:50] View history, see transaction with category + Stellar link
[03:00] Export PDF audit report, click Stellar link to verify on-chain
[03:30] "That's Audsie! Built on Stellar for MSMEs in the Philippines"
```

**Pitch Deck Structure:**
1. Problem: Filipino MSMEs can't access credit
2. Solution: Audsie blockchain wallet + audit reports
3. Demo: (play video or live demo)
4. Tech: Stellar Soroban, React, zero-backend
5. Impact: Portable financial identity for millions of MSMEs
6. Roadmap: v0.2 (GCash integration), v0.3 (mainnet), v1.0 (loan marketplace)

**Success Criteria:**
- [ ] Demo script tested and timed
- [ ] All keypairs/contract IDs documented
- [ ] Pitch deck is compelling (5-7 slides max)
- [ ] Video is clear and under 5 minutes

---

## Risk Register & Mitigations

| Risk | Severity | Likelihood | Mitigation |
|------|----------|------------|-----------|
| Soroban contract compilation fails | High | Medium | Start Phase 1 immediately; test locally first; have Stellar docs open |
| Stellar RPC event polling times out | High | Medium | Implement exponential backoff + retry logic; cache events locally |
| Keypair lost if browser storage cleared | Medium | High | Add warning in UX; document backup process |
| Network connectivity issues during demo | Medium | Medium | Pre-test all endpoints; have offline fallback screens |
| PDF export takes > 30 seconds | Medium | Low | Implement pagination for events; cache PDF locally |
| Frontend deploys with wrong contract ID | Medium | Medium | Double-check .env before deploy; test on staging |
| Demo exceeds 3 minutes | Low | Low | Time each step during rehearsal; cut non-essential features |

---

## Definition of Done

### Contract is "Done" When:
- [ ] Code compiles without warnings
- [ ] All 5 unit tests pass
- [ ] Contract deployed to testnet
- [ ] Can invoke functions via CLI without errors
- [ ] Events are emitted and visible in logs

### Frontend is "Done" When:
- [ ] All 6 screens render correctly
- [ ] No TypeScript errors
- [ ] Responsive on mobile (320px+)
- [ ] Stellar SDK calls work without errors
- [ ] Soroban contract invocation successful

### Integration is "Done" When:
- [ ] Full E2E flow works end-to-end
- [ ] Transaction lifecycle: create → categorize → export
- [ ] Error scenarios handled gracefully
- [ ] PDF export includes all data + links
- [ ] Lighthouse score 80+

### Demo is "Done" When:
- [ ] Script tested end-to-end in < 3 minutes
- [ ] All keypairs/contract IDs documented
- [ ] Video recorded (optional)
- [ ] Pitch deck complete
- [ ] Ready for judges

---

## Demo Script (Detailed)

### Setup (Assume pre-configured)
- Contract deployed to testnet (CONTRACT_ID = `C...`)
- Frontend live on Vercel
- Test merchant keypair ready
- 20 XLM pre-funded in wallet

### Live Demo (3 minutes, target)

```
[Scene] Browser open to Audsie home page

[00:00] "Hi, I'm Maria, a sari-sari store owner in Quezon City."
        "I need a way to track my sales and prove my income to get a loan."

[Narration] "Let me show you Audsie..."

[00:20] Navigate to /setup
        Enter phone: +63 912 345 6789
        Receive OTP: 123456 (pre-sent)
        Click verify

[00:50] Keystroke: PIN creation (1234)
        System generates wallet, shows:
        - Public Key (masked)
        - Balance: 20 XLM = ₱1,000

[01:10] Navigate to /receive
        Display large QR code
        "My customers can scan this QR to pay me"

[01:30] [PRE-RECORDED VIDEO PLAYS]
        Payer phone: Scans QR with Freighter wallet
        Enters amount: 10 XLM
        Clicks "Send" button
        [Real-time on merchant screen: balance updates to 30 XLM]

[02:00] Navigate to /ledger
        Show incoming transaction card (10 XLM)
        Drag card to "Revenue" bucket
        [Waiting animation] "Anchoring to Stellar blockchain..."
        [Confirmation] "✓ Synced"

[02:30] Navigate to /history
        Show transaction: Date | 10 XLM | Revenue | [Stellar link]
        Click Stellar link: Opens Stellar Expert explorer, shows transaction

[02:50] Navigate to /export
        Click "Generate Report"
        [PDF downloads]
        "This is my verified audit report. I can now apply for a bank loan!"

[03:10] Slide: Key features recap
        ✓ Multi-channel payments (unified view)
        ✓ On-chain categorization (immutable audit trail)
        ✓ PDF export for banks & BIR
        ✓ Zero blockchain knowledge needed

[03:25] "Audsie enables 900,000 Filipino MSMEs to access credit.
        Built on Stellar. Open source. Starting with MVP on testnet."

[03:35] End
```

---

## Success Criteria Summary

### MVP Must-Haves (All Required)
- ✅ Phone-based signup (OTP or offline PIN)
- ✅ Stellar wallet generation
- ✅ QR code generation for receiving payments
- ✅ Payment detection from Horizon API
- ✅ Transaction on-chain anchoring via Soroban
- ✅ Drag-and-drop categorization
- ✅ Category stored on-chain (immutable)
- ✅ Category retag with audit trail
- ✅ Transaction history filtered by category
- ✅ PDF audit report export
- ✅ Stellar Explorer verification links
- ✅ Full flow < 3 minutes
- ✅ Testnet deployment live

### Stretch Goals (Nice-to-Have)
- 🚀 Multiple categories customizable per merchant
- 🚀 Mobile app (iOS/Android)
- 🚀 GCash/Maya API integration
- 🚀 Transaction receipts (email)
- 🚀 Loan marketplace integration

---

## Next Steps

1. **Immediately**: Resolve Critical Decisions (Section above)
2. **Phase 0** (1h): Execute setup checklist
3. **Phase 1** (4h): Begin smart contract development
4. **Parallel**: Phase 2 frontend scaffolding
5. **Ongoing**: Track time; adjust phases as needed

**Estimated Completion**: 17-19 hours from start (May 21 afternoon to May 22 late afternoon)

---

**Created By:** Co-Founder Critical Review  
**Last Updated:** 2026-05-21  
**Next Review:** After Phase 0 completion
