# Audsie MVP - Co-Founder Executive Summary
## Strategic Overview & Decision Log

**Date**: 2026-05-21  
**Status**: Ready for Development  
**Prepared By**: Critical Co-Founder Review  

---

## PROJECT VISION (1-Minute Pitch)

**Problem**: 900,000 Filipino micro-merchants receive payments via fragmented channels (cash, GCash, Maya, bank transfers) with zero unified record. They can't prove income to banks → no access to credit → turn to predatory lenders (20-50% interest).

**Solution**: Audsie — a blockchain-backed financial ledger where:
- Every payment is recorded in one unified, auditable history
- Each transaction is anchored to the Stellar blockchain (immutable)
- Merchants export BIR-ready audit reports showing categorized income
- Merchants use these reports to apply for formal credit

**Innovation**: On-chain transaction categorization with full audit trail. Merchants categorize transactions via drag-and-drop; categories stored immutably on Soroban smart contract.

**MVP**: Browser-based app. Merchant signs up → wallet created → receives QR code → payments recorded → categorizes → exports PDF. All in < 3 minutes.

**Timeline**: 17-19 hours to testnet MVP (May 21 afternoon → May 22 afternoon)

---

## CRITICAL DECISIONS (LOCKED)

### ✅ Decision 1: Backend Architecture
**CHOSEN**: Offline-first (localStorage + PIN)  
**Why**: Faster development, simpler demo ("no backend needed"), aligns with blockchain-native ethos  
**Trade-off**: Account recovery not possible (merchants must back up keypair)  
**Mitigation**: Add security warnings in UX; post-MVP add Supabase recovery

### ✅ Decision 2: Transaction Data Entry
**CHOSEN**: Batch CSV import for MVP demo  
**Why**: Fast, realistic for demo (pre-load 10 transactions)  
**Post-MVP**: Add GCash/Maya API integration, manual entry UI  

### ✅ Decision 3: Demo Payment Flow
**CHOSEN**: Live payment send (with pre-recorded fallback)  
**Why**: More impressive for judges  
**Risk**: Network failure during demo  
**Mitigation**: Have pre-recorded video backup ready; test endpoints before demo

### ✅ Decision 4: Categories
**CHOSEN**: Merchant-customizable (created on-chain)  
**Why**: More flexible, better UX, shows Soroban capability  
**MVP Default**: 5 pre-created: Revenue, Rent, Supplies, Utilities, Other  
**Technical Impact**: Requires `create_category()` function in contract

### ✅ Decision 5: MVP Scope
**CHOSEN**: 4 must-have screens only  
- Setup (create wallet + PIN)
- Dashboard (balance + recent txs)
- Ledger (drag-drop categorization)
- Export (PDF generation)

**Optional (time permitting)**:
- QR code receive screen
- Transaction history with filters

**Explicitly Out**: Send payments, GCash integration, mobile app

---

## RISK ASSESSMENT & MITIGATIONS

| Risk | Severity | Mitigation | Owner |
|------|----------|-----------|-------|
| Soroban contract complexity | 🔴 HIGH | Start immediately, test locally first, have docs open | Dev |
| Stellar RPC event polling reliability | 🔴 HIGH | Implement exponential backoff + local caching | Dev |
| Network connectivity during demo | 🟡 MEDIUM | Pre-recorded fallback video ready | Demo |
| Keypair loss (no recovery) | 🟡 MEDIUM | Add UX warnings + backup instructions | Dev |
| PDF export performance (1000+ txs) | 🟡 MEDIUM | Test with sample data during Phase 3 | Dev |
| Demo exceeds 3 minutes | 🟡 MEDIUM | Time each step during rehearsal; cut non-essentials | Demo |

---

## COMPETITIVE ADVANTAGES

| Feature | Audsie | GCash | Manual Logbook | Banks |
|---------|--------|-------|-----------------|-------|
| Multi-channel view | ✅ | ❌ | ❌ | N/A |
| Immutable on-chain | ✅ | ❌ | ❌ | N/A |
| Categorization | ✅ (on-chain) | ❌ | ❌ | ✅ (after loan) |
| PDF export | ✅ | ❌ | ❌ | N/A |
| Portable (works anywhere) | ✅ | ❌ | ❌ | ❌ (tied to bank) |
| No intermediary | ✅ | ❌ | ✅ | ❌ |

---

## SUCCESS METRICS (MVP)

### Must-Have (100% Required)
- ✅ Merchant creates wallet (keypair generated, stored securely)
- ✅ Merchant receives payment (detected from Stellar network)
- ✅ Transaction anchored to Soroban (immutable proof)
- ✅ Drag-and-drop categorization (intuitive UX)
- ✅ Category stored on-chain (verifiable audit trail)
- ✅ PDF export with Stellar Explorer links (verifiable)
- ✅ Full flow completes in < 3 minutes
- ✅ Testnet deployment live

### Stretch Goals (Nice-to-Have)
- 🚀 Transaction history with category filters
- 🚀 QR code receive screen
- 🚀 Category analytics (pie chart, monthly trends)

### Post-MVP Roadmap (v0.2 onwards)
- 🔄 GCash/Maya API integration
- 🔄 Fiat on/off-ramp (XLM ↔ ₱)
- 🔄 Mobile app (iOS/Android)
- 🔄 Loan marketplace integration
- 🔄 Tax filing automation

---

## TECHNICAL ARCHITECTURE

### Layers

```
┌─────────────────────────────────────────┐
│ Frontend (React + Vite)                  │
│ • Browser-based, mobile-responsive      │
│ • Stellar SDK integration                │
│ • Drag-and-drop categorization UI       │
└────────────┬────────────────────────────┘
             │
┌────────────▼────────────────────────────┐
│ Stellar Network (Testnet)                │
│ ┌────────────────────────────────────┐  │
│ │ Base Layer: Wallets & Payments     │  │
│ │ • Keypair storage                  │  │
│ │ • XLM balance updates              │  │
│ │ • Payment settlement (~5 sec)      │  │
│ └────────────────────────────────────┘  │
│ ┌────────────────────────────────────┐  │
│ │ Smart Contract Layer: Soroban      │  │
│ │ • Audit ledger (immutable txs)    │  │
│ │ • Categorization (immutable)      │  │
│ │ • Change audit trail              │  │
│ │ • Event logging                   │  │
│ └────────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

### Tech Stack

| Layer | Tech | Why |
|-------|------|-----|
| Frontend | React 18 + TypeScript | Large Stellar ecosystem; first-class TS support |
| Build | Vite | ~100ms HMR; fastest dev loop |
| Styling | Tailwind CSS | Rapid prototyping; dark mode ready |
| State | React Context | Simple for MVP; no Redux bloat |
| Stellar | `@stellar/stellar-sdk` | Official; most comprehensive |
| Smart Contract | Rust + Soroban | Safe, type-system, official SDK |
| PDF | jsPDF + html2canvas | Client-side; no server needed |
| Hosting | Vercel | Zero-config deploy; edge CDN |

### Zero-Backend Philosophy
- No backend server
- No database (data lives on-chain + browser localStorage)
- Direct browser → Stellar network communication
- All business logic on Soroban smart contract

---

## IMPLEMENTATION PHASES

### Phase 0: Setup (1 hour) ✅
- Install tools (Rust, Stellar CLI, Node)
- Create project structure
- Generate + fund Stellar accounts
- Create `.env` file

### Phase 1: Smart Contract (4 hours) 🔥 CRITICAL PATH
- Build Soroban contract (record, tag, retag, events)
- Write 5 unit tests
- Deploy to testnet
- Verify via CLI

**Key Functions:**
- `initialize_merchant()` - set up profile
- `record_transaction()` - anchor payment
- `tag_transaction()` - assign category (immutable)
- `retag_transaction()` - change category with audit trail
- `create_category()` - merchant creates custom categories

### Phase 2: Frontend Scaffolding (2 hours, parallel with Phase 1)
- Create React app with Vite
- Set up TypeScript + Tailwind
- Create folder structure
- Verify Stellar SDK imports

### Phase 3: Frontend Features (3 hours, after Phase 1)
- **Setup screen**: Create wallet, set PIN, show keypair
- **Dashboard**: Show balance (XLM + PHP), recent transactions
- **Ledger**: Drag-and-drop categorization interface
- **Export**: Generate PDF with transaction history + Stellar links
- **Optional**: QR code receive, transaction history

### Phase 4: Integration & Testing (3 hours)
- Wire up all components (contract ↔ frontend)
- Test full E2E flow (signup → receive → categorize → export)
- Handle error cases gracefully
- Mobile responsiveness check

### Phase 5: Deployment (1.5 hours)
- Deploy contract to testnet (if not done in Phase 1)
- Deploy frontend to Vercel
- Configure environment variables
- Test live deployment

### Phase 6: Demo Preparation (2 hours)
- Create detailed demo script (with timing)
- Record demo video (optional, as backup)
- Prepare 5-slide pitch deck
- Document all keypairs/contract IDs

**Total**: ~17-19 hours (May 21 afternoon → May 22 afternoon)

---

## DEMO SCRIPT (3 Minutes)

```
[00:00] "I'm Maria, a sari-sari store owner. I need to prove my income to get a bank loan."

[00:20] Signup: Enter phone number → Get wallet

[00:50] Dashboard: Show balance 20 XLM = ₱1,000

[01:10] Generate QR code for customers to pay

[01:30] [LIVE or PRE-RECORDED] Payer scans QR, sends 10 XLM

[02:00] Dashboard updates: 30 XLM = ₱1,500

[02:20] Drag transaction to "Revenue" category → on-chain anchored

[02:40] View history: See transaction with category + Stellar link

[02:55] Export PDF → Click Stellar link → Verify on-chain

[03:10] "That's Audsie. Built on Stellar for MSMEs in the Philippines."
```

**Time**: < 3 minutes  
**Key Moments**: Payment arrival (wow factor), drag-drop (intuitive), Stellar link (trustworthy)

---

## QUALITY GATES

### Before Starting Phase 1
- [ ] Stellar account funded (10,000 XLM)
- [ ] Soroban CLI working (`soroban --version`)
- [ ] `.env` file configured
- [ ] Git repo initialized

### Before Starting Phase 3
- [ ] Contract compiles without errors
- [ ] 5 tests pass
- [ ] Contract deployed to testnet
- [ ] Contract ID obtained and stored in `.env`

### Before Phase 4
- [ ] React app loads without errors
- [ ] All 4 screens render
- [ ] Stellar SDK imports work
- [ ] Soroban SDK imports work

### Before Phase 5
- [ ] Full E2E flow works (setup → receive → categorize → export)
- [ ] Error handling tested (network fails, contract fails)
- [ ] Mobile responsive (320px-430px)
- [ ] Lighthouse score 80+

### Before Phase 6
- [ ] Live deployment accessible
- [ ] Demo script timed
- [ ] Backup video recorded
- [ ] Pitch deck complete

---

## KEY DELIVERABLES

### Code
- `contract/src/lib.rs` (200-300 lines)
- `frontend/src/` (5-6 main screens, ~500-700 lines)
- `.env` (configuration)
- `README.md` (how to run locally)

### Documentation
- `IMPLEMENTATION_ROADMAP.md` ✅ (created)
- `TECHNICAL_SPECS.md` ✅ (created)
- `DEMO_SCRIPT.md` (to create)
- Smart contract API docs
- Frontend component documentation

### Demo Assets
- Video (MP4, < 5 min)
- Pitch deck (PDF, 5-7 slides)
- Live deployment URL (Vercel)
- Contract ID (Soroban testnet)

---

## KNOWN CONSTRAINTS

1. **Testnet Only**: MVP on Stellar testnet (not mainnet); uses Friendbot for funding
2. **No Fiat On/Off-Ramp**: No XLM → PHP conversion; only show balance
3. **No GCash Integration**: Transactions manually entered or CSV imported; post-MVP integration
4. **No Mobile App**: Browser-based MVP; iOS/Android post-MVP
5. **Keypair Not Recoverable**: No backup phrase; if lost, must create new wallet (post-MVP recovery)
6. **No Merchant-to-Merchant**: Receive-only; send payments out of MVP scope

---

## SUCCESS STORY (Post-MVP Vision)

**3-Month Roadmap (Post-MVP)**:
1. **v0.2** (Week 1-2): GCash/Maya API integration
2. **v0.3** (Week 3-4): Fiat on/off-ramp (XLM ↔ ₱)
3. **v1.0** (Month 2-3): Mobile app + loan marketplace partnerships

**1-Year Vision**:
- 10,000 MSMEs using Audsie
- ₱100M+ in verified income tracked on-chain
- 1,000+ merchants approved for credit via Audsie proof
- Partnerships with 5+ banks
- Mainnet deployment (PHPSC stablecoin)

**Impact**: "Every Filipino micro-merchant has portable, immutable financial identity → access to credit → escape predatory lending"

---

## DECISION LOG

| Decision | Chosen | Alternative | Rationale | Owner |
|----------|--------|-----------|-----------|--------|
| Backend | Offline | Supabase | Faster dev, simpler demo | Arch |
| Contracts | Customizable | Fixed | Better UX, shows capability | Product |
| Demo | Live send | Pre-recorded | More impressive for judges | Demo |
| Smart Language | Rust/Soroban | JS/Soroban | Type-safe, official SDK | Dev |
| Frontend | React | Vue/Svelte | Largest Stellar ecosystem | Dev |
| Hosting | Vercel | Railway | Zero-config deploy | DevOps |

---

## SIGN-OFF

**Reviewed By**: Co-Founder (Critical Analysis)  
**Date**: 2026-05-21  
**Status**: ✅ APPROVED FOR DEVELOPMENT  
**Confidence**: High (well-defined scope, realistic timeline, clear success criteria)  
**Next Step**: Execute Phase 0 (15-min setup) → Phase 1 (4-hour smart contract sprint)

---

**Document History**:
- v1.0 (2026-05-21): Initial creation, all critical decisions locked

**Related Documents**:
- IMPLEMENTATION_ROADMAP.md (detailed phases)
- TECHNICAL_SPECS.md (smart contract + frontend specs)
- DEVELOPMENT_STATUS.md (progress tracking)
- QUICK_START.md (15-min setup guide)
