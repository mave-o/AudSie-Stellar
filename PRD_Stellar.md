# Product Requirements Document — MSME Stellar Wallet & Audit Platform

**Version:** 1.0.0  
**Date:** 2026-05-21  
**Status:** Ready for Development  
**Product:** MSME Stellar Wallet & Audit Platform (Audsie)  
**Target Region:** Philippines (SEA)  
**Network:** Stellar Testnet (MVP) → Mainnet (Post-MVP)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Product Overview](#product-overview)
3. [Problem Statement](#problem-statement)
4. [Solution](#solution)
5. [User Personas](#user-personas)
6. [Functional Requirements](#functional-requirements)
7. [Technical Architecture](#technical-architecture)
8. [Success Metrics](#success-metrics)
9. [Timeline & Roadmap](#timeline--roadmap)
10. [Constraints & Assumptions](#constraints--assumptions)
11. [Out of Scope (MVP)](#out-of-scope-mvp)

---

## Executive Summary

**MSME Stellar Wallet & Audit Platform** (codenamed **Audsie**) solves a critical problem for Filipino micro-enterprises: fragmented payment channels with no unified, auditable financial ledger.

Currently, sari-sari store owners, bakeries, and online resellers receive payments via cash, GCash, Maya, and bank transfers — with zero visibility into cash flow and no way to prove financial history for credit applications. This results in:
- Poor cash flow visibility and capital depletion risk
- Inability to access formal credit (no audit trail)
- Dependency on predatory informal lenders (20–50% interest)
- Manual, error-prone reconciliation against a physical logbook

**Audsie** creates a tamper-proof, blockchain-anchored financial ledger where:
- Every incoming payment (regardless of channel) is recorded in a single, unified transaction history
- Each transaction is cryptographically anchored to the Stellar testnet via a Soroban smart contract
- Merchants can export auditable reports (PDF) showing BIR-ready financial data
- The immutable on-chain record serves as proof of business income for credit applications

**MVP Demo:** Merchant signs up with phone number → receives Stellar wallet → generates QR code → receives payment → transaction auto-anchored to Stellar → exports audit report. All in under 3 minutes.

---

## Product Overview

### What is the MSME Stellar Wallet?

The MSME Stellar Wallet is a **mobile-first web/app platform** that gives Filipino micro-entrepreneurs a unified, blockchain-backed financial ledger. Instead of maintaining a physical logbook and guessing their cash position, merchants get:

1. **Real-time wallet** — See balance instantly from multi-channel payments
2. **Unified transaction history** — All payments (cash, GCash, Maya, bank transfers) in one place
3. **On-chain anchoring** — Each transaction is cryptographically recorded on Stellar (immutable)
4. **Audit reports** — Download BIR-ready PDF showing verified income history
5. **Credit identity** — Portable financial proof for loan applications

### Core Workflow

```
1. Merchant signs up with phone number (OTP)
   ↓
2. System creates Stellar wallet (no keys to manage)
   ↓
3. Merchant generates QR Ph code (EMVCo standard)
   ↓
4. Customers scan QR and pay (GCash, cash, bank transfer)
   ↓
5. Payment recorded in transaction history
   ↓
6. Soroban smart contract anchors transaction to blockchain
   ↓
7. Merchant sees real-time balance + Stellar Explorer verification link
   ↓
8. Merchant exports PDF audit report (for bank/BIR)
   ↓
9. Uses audit report to apply for formal credit
```

### Key Differentiators

| Feature | Manual Logbook | GCash App | **Audsie** |
|---|---|---|---|
| **Multi-channel visibility** | ❌ (manual entry) | ❌ (GCash only) | ✅ (cash, GCash, Maya, bank) |
| **Real-time balance** | ❌ (end-of-day) | ✅ | ✅ |
| **Immutable audit trail** | ❌ (can be erased) | ❌ (GCash can delete) | ✅ (blockchain) |
| **BIR-ready export** | ❌ (manual) | ❌ | ✅ (instant PDF) |
| **Credit-ready proof** | ❌ (not trusted) | Partial (GCash history only) | ✅ (on-chain proof) |
| **Blockchain security** | ❌ | ❌ | ✅ |
| **Works offline** | ✅ (manual) | ❌ | Partial (records batched) |

---

## Problem Statement

### Context

The Philippines has **~900,000 MSMEs** contributing **₱2 trillion** annually to GDP. These are:
- Sari-sari store owners (95% of retail in villages)
- Online resellers (Shopee, Lazada)
- Market vendors (wet markets, public markets)
- Bakeries, tailors, repair shops, etc.

**Key statistic:** 85% of MSMEs are unbanked or underbanked (limited formal credit access).

### The Pain

1. **Fragmented Payment Channels**
   - Customers pay via cash, GCash, Maya, bank transfer — no unified view
   - Merchant manually writes each transaction in a logbook
   - High error rate; hard to spot discrepancies

2. **Poor Cash Flow Visibility**
   - "Do I have ₱10k in cash right now? I don't know..."
   - Risk of capital depletion without early warning
   - Can't plan inventory or payroll confidently

3. **No Credit-Ready Financial Proof**
   - Banks require 2–3 years of audited financial statements
   - A physical logbook is not acceptable as proof
   - Merchants can't borrow to expand, scale inventory, or handle emergencies

4. **Predatory Informal Lending**
   - Shut out from formal credit, MSMEs turn to informal lenders
   - Interest rates: 20–50% per month (vs. 10–15% annual for bank credit)
   - Results in debt trap: borrow ₱100k, repay ₱200k+ over time

5. **Manual, Error-Prone Reconciliation**
   - Merchant reconciles transactions manually every night
   - Mistakes compound (typos, missed entries, duplicate recordings)
   - No audit trail if a transaction is disputed

---

## Solution

### How Audsie Works

**Layer 1: Unified Wallet**
- Merchant signs up with just their phone number (OTP via SMS)
- System generates a Stellar keypair server-side (merchant doesn't manage keys)
- Merchant receives a QR Ph code (BSP-compliant, EMVCo Tag 26 standard)

**Layer 2: Multi-Channel Payment Recording**
- Customers pay via cash, GCash, Maya, bank transfer
- Backend automatically logs each payment (API from GCash/Maya; manual entry for cash)
- Transaction appears in real-time in merchant's transaction history

**Layer 3: Blockchain Anchoring**
- Every transaction is anchored to Stellar testnet via Soroban smart contract
- Anchor creates cryptographic proof: `TxHash + Merchant ID + Amount + Timestamp`
- Result: immutable audit trail (can't be edited, deleted, or falsified)

**Layer 4: Audit Report Export**
- Merchant clicks "Export Report"
- Frontend queries Soroban for all transaction hashes
- Generates PDF: Date | Amount | Channel | Category | Stellar Explorer Link
- Result: BIR-ready proof of income for credit applications

**Layer 5: Credit-Ready Identity**
- Merchant can now apply for formal credit with Audsie report as proof
- Banks see: "This merchant earned ₱500k in 6 months (verified on-chain)"
- Result: Access to low-interest credit (10–15% annual vs. 20–50% monthly)

### Why Stellar?

1. **Purpose-built for payments** — Fast, low-cost, designed for emerging markets
2. **Soroban smart contracts** — Enables immutable audit logic without external APIs
3. **Stablecoin support** — XLM or PHP-pegged stablecoins
4. **Regulatory pathways** — SEP-10 (auth), SEP-24 (on/off-ramp), SEP-41 (multi-sig)
5. **Low transaction costs** — Fractions of a cent per anchor (affordable for SMEs)
6. **Transparent** — All transactions verifiable on Stellar Expert explorer

---

## User Personas

### Persona 1: Maria (Micro Merchant)

| Attribute | Value |
|---|---|
| **Role** | Sari-sari store owner |
| **Age** | 34 |
| **Tech Savvy** | Low-to-medium (can use GCash, WhatsApp) |
| **Pain Points** | "I don't know how much cash I have at end of day; can't get a loan" |
| **Goal** | See real-time balance, build credit history, access formal loans |
| **Device** | Android smartphone (5–10 years old, 2GB RAM) |
| **Internet** | Mobile data (2G/3G, sometimes unreliable) |
| **Monthly Sales** | ₱50k–100k |

**Maria's Flow:**
1. Receives SMS: "Sign up for Audsie with your phone number"
2. Enters phone number, receives OTP
3. Clicks link, gets Stellar wallet + QR code
4. Prints QR code or shows on phone to customers
5. Over 3 months, receives ₱150k in mixed payments (cash, GCash, Maya)
6. All recorded automatically in Audsie
7. Exports PDF: "Maria's Sari-Sari Store — ₱150k verified income"
8. Applies for ₱50k loan from bank → approved (credit now exists!)
9. Uses loan to expand inventory

### Persona 2: Ramon (Merchant Using Backend)

| Attribute | Value |
|---|---|
| **Role** | Online reseller (Shopee, Lazada) |
| **Age** | 28 |
| **Tech Savvy** | Medium (runs e-commerce business) |
| **Pain Points** | "GCash shows my balance, but it's not proof of income for a loan" |
| **Goal** | Unified income records, formal credit access, business scale-up |
| **Device** | Smartphone + laptop |
| **Internet** | Stable mobile data + WiFi at home |
| **Monthly Sales** | ₱200k–500k |

**Ramon's Flow:**
1. Signs up for Audsie
2. Connects API: GCash account (automatic sync)
3. Also logs cash sales manually or via barcode scanner
4. Audsie dashboard shows: "This month: ₱350k from GCash, ₱80k cash"
5. After 6 months: ₱2.1M total verified income
6. Exports BIR-ready report showing all transactions
7. Applies for ₱500k expansion loan → bank approves based on Audsie proof
8. Uses loan to stock more inventory, hire staff, scale business

### Persona 3: Lender/Bank (Post-MVP)

| Attribute | Value |
|---|---|
| **Role** | Bank credit officer |
| **Tech Savvy** | High |
| **Pain Points** | "How do I verify MSME income claims? Physical logbook isn't trustworthy" |
| **Goal** | Fast, trustworthy MSME credit verification; reduce non-performing loans |

**Lender's Flow (Future):**
1. Merchant applies for ₱100k loan, provides Audsie audit report
2. Officer clicks Stellar Explorer link in report → verifies transaction hashes
3. Sees: "All 200+ transactions are on Stellar (immutable, audited)"
4. Decision: Approve loan with confidence
5. Audsie serves as ongoing proof-of-income for follow-up credit lines

---

## Functional Requirements

### Requirement 1: Merchant Wallet Creation

**User Story:** As a Filipino micro-merchant, I want to sign up with just my phone number and receive a Stellar wallet so that I can start receiving payments without blockchain knowledge.

**Acceptance Criteria:**

- [ ] WHEN the merchant enters their phone number and receives OTP THEN the system SHALL verify the OTP and create a Supabase auth user.
- [ ] WHEN auth is confirmed THEN the system SHALL generate a Stellar keypair server-side and store the secret key in Supabase Vault (encrypted).
- [ ] WHEN the keypair is created THEN the system SHALL display the merchant's public key and a simple onboarding screen.
- [ ] WHEN the merchant completes onboarding THEN the system SHALL fund their wallet with XLM via Friendbot (testnet) or an on-ramp (mainnet).
- [ ] WHEN the wallet is ready THEN the system SHALL display the merchant's balance in ₱ (converted from XLM) and allow them to proceed to QR generation.
- [ ] IF the merchant loses their phone THEN the system SHALL allow recovery via Supabase auth recovery flow (email or backup phone).

**Technical Notes:**
- Backend: POST `/auth/otp/send` and POST `/auth/otp/verify`
- Backend: POST `/wallet/create` (generates keypair, stores in Vault)
- Contract: No on-chain requirement (wallet generation is off-chain)

---

### Requirement 2: QR Ph Code Generation

**User Story:** As a merchant, I want to generate a BSP-compliant QR Ph code so that my customers can pay me using any Stellar wallet or payment app that supports EMVCo Tag 26.

**Acceptance Criteria:**

- [ ] WHEN the merchant clicks "Generate QR" THEN the system SHALL create a QR Ph code conforming to EMVCo Tag 26 standard.
- [ ] WHEN the QR is generated THEN the system SHALL embed the merchant's public key, merchant ID, and optional amount.
- [ ] WHEN the QR is displayed THEN the system SHALL allow the merchant to view, print, or share the QR code via WhatsApp, Facebook, etc.
- [ ] WHEN a customer scans the QR THEN a Stellar wallet app (Albedo, Freighter, Stellar Pay) SHALL recognize the payment request.
- [ ] WHEN the payment is confirmed and sent THEN the Stellar network SHALL settle the transaction within ~5 seconds.

**QR Ph Payload Example:**
```
000201
0102 12
26 [merchant info — Tag 26]
  00 [globally unique identifier]
  01 [merchant public key]
52 0000
5303 608
54 [optional amount]
5802 PH
59 [merchant name]
60 [merchant city]
6304 [CRC-16]
```

**Technical Notes:**
- Frontend: Use `qrcode.react` library to generate
- Backend: Provide QR generation endpoint if needed
- Standard: EMVCo version 2.3 (BSP requirement)

---

### Requirement 3: Transaction Recording (Multi-Channel)

**User Story:** As a backend system, I want to record merchant payments from multiple channels (cash, GCash, Maya, bank transfer) so that all transactions are unified in a single history.

**Acceptance Criteria:**

- [ ] WHEN a payment arrives via GCash THEN the system SHALL log the transaction (merchant ID, amount, channel, timestamp) into Supabase.
- [ ] WHEN a payment arrives via cash THEN the merchant or employee SHALL manually enter it (or scan barcode); system logs to Supabase.
- [ ] WHEN a payment is logged THEN the system SHALL update the merchant's balance in real-time.
- [ ] WHEN the merchant views transaction history THEN the system SHALL display all transactions with channel, amount, timestamp, and verification status.
- [ ] IF a transaction fails to record THEN the system SHALL display an error and offer retry.
- [ ] WHEN transaction data is stored THEN the system SHALL prepare it for on-chain anchoring (store in pending queue).

**Technical Notes:**
- Backend: POST `/payment/receive` (validates, stores in `transactions` table)
- Schema: `transactions(id, merchant_id, amount, channel, status, created_at)`
- Channels: "cash", "gcash", "maya", "bank", "stellar"

---

### Requirement 4: On-Chain Transaction Anchoring (Soroban)

**User Story:** As an audit system, I want to anchor each merchant transaction to the Stellar blockchain via a Soroban smart contract so that the transaction history is immutable and verifiable.

**Acceptance Criteria:**

- [ ] WHEN a transaction is recorded in Supabase THEN the system SHALL invoke `anchor_tx` on the Soroban audit contract.
- [ ] WHEN the contract receives the anchor call THEN it SHALL store the transaction record (merchant ID, amount, channel, timestamp, tx_hash) in persistent storage.
- [ ] WHEN the transaction is stored THEN the contract SHALL emit an event with the unique transaction ID and verification details.
- [ ] WHEN the event is emitted THEN the backend SHALL listen and update Supabase with the Stellar transaction hash and ledger sequence.
- [ ] IF the anchor call fails THEN the system SHALL retry (up to 3 times) before marking as failed.
- [ ] WHEN the transaction is anchored THEN the system SHALL display a "Verified ✓" badge in the UI with a link to Stellar Expert explorer.

**Technical Notes:**
- Contract function: `anchor_tx(merchant_id, amount, channel, timestamp) → tx_id`
- Backend: Listens to Soroban RPC events
- Supabase: Update `stellar_tx_hash` and `soroban_ledger` fields
- Explorer link: `https://stellar.expert/explorer/testnet/tx/{tx_hash}`

---

### Requirement 5: Real-Time Balance Display

**User Story:** As a merchant, I want to see my real-time balance across all payment channels so that I know my cash position at any moment.

**Acceptance Criteria:**

- [ ] WHEN the merchant opens the app THEN the system SHALL query Supabase for the merchant's Stellar account balance.
- [ ] WHEN the balance is retrieved THEN the system SHALL convert XLM to PHP (using current exchange rate) and display prominently.
- [ ] WHEN a payment is received THEN the system SHALL update the balance in real-time (within <2 seconds).
- [ ] WHEN the merchant's balance changes THEN the system SHALL emit a Supabase Realtime event to notify the mobile app.
- [ ] WHEN the balance is displayed THEN the system SHALL also show a breakdown: "Cash: ₱5k | GCash: ₱8k | Maya: ₱2k".
- [ ] IF the balance query fails THEN the system SHALL display the last cached balance with a "Last updated: X minutes ago" label.

**Technical Notes:**
- Frontend: Subscribe to Supabase Realtime on `transactions` table
- Backend: Query Horizon API for Stellar account balance
- Exchange rate: Use Stellar XLM/PHP price feed (or hardcode for testnet: 1 XLM = ₱50)

---

### Requirement 6: Transaction History & Explorer Links

**User Story:** As a merchant, I want to view all my transactions and verify each one on the Stellar blockchain so that I can confirm the authenticity of my records.

**Acceptance Criteria:**

- [ ] WHEN the merchant opens the transaction history screen THEN the system SHALL display a paginated list of all transactions (newest first).
- [ ] WHEN the list is displayed THEN each transaction SHALL show: date, amount (₱), channel, status (pending/confirmed), and a verification link.
- [ ] WHEN the merchant clicks a transaction THEN the system SHALL show details: merchant name, buyer info (if available), memo, Stellar tx hash, and blockchain explorer link.
- [ ] WHEN the merchant clicks the explorer link THEN the browser SHALL open `https://stellar.expert/explorer/testnet/tx/{tx_hash}` (testnet) or mainnet equivalent.
- [ ] WHEN the merchant views the explorer page THEN they SHALL see the immutable on-chain record confirming the transaction.
- [ ] IF a transaction is pending THEN the system SHALL show "Pending... " with a retry button.
- [ ] WHEN a transaction is confirmed THEN the system SHALL display a checkmark (✓) and the Stellar tx hash.

**Technical Notes:**
- Frontend: GET `/transactions/:merchant_id?page=1&per_page=20`
- Response: Array of transactions with `stellar_tx_hash`, `soroban_ledger`, `explorer_url`
- Pagination: Standard offset/limit pattern

---

### Requirement 7: Audit Report Export (PDF)

**User Story:** As a merchant, I want to export a verified audit report showing all my transactions so that I can present it to banks or tax authorities as proof of income.

**Acceptance Criteria:**

- [ ] WHEN the merchant clicks "Export Report" THEN the system SHALL generate a PDF containing all transactions from a specified date range.
- [ ] WHEN the PDF is generated THEN it SHALL include: merchant name, public key, date range, transaction table (date | amount | channel | category | Stellar hash | explorer link).
- [ ] WHEN the PDF is created THEN it SHALL include a disclaimer: "This report is verified on the Stellar blockchain and auditable at the links below."
- [ ] WHEN the PDF is generated THEN the system SHALL also include summary statistics: total transactions, total amount, average transaction size.
- [ ] WHEN the merchant downloads the PDF THEN it SHALL be named: `Audsie_AuditReport_{MerchantName}_{YYYYMMDD}.pdf`.
- [ ] WHEN the merchant opens the PDF on a desktop THEN links to Stellar Expert SHALL be clickable for verification.

**Report Structure:**
```
═══════════════════════════════════════════
       Audsie Verified Audit Report
═══════════════════════════════════════════

Merchant:       Maria's Sari-Sari Store
Public Key:     GBJC5TWU...
Report Date:    2026-05-21
Date Range:     2026-03-01 to 2026-05-21

───────────────────────────────────────────
TRANSACTIONS
───────────────────────────────────────────
Date        | Amount | Channel | Category | Stellar Hash      | Verified
2026-05-21  | ₱2,500 | GCash   | Revenue  | a3f2bc9d...      | ✓
2026-05-20  | ₱1,200 | Cash    | Revenue  | 7e2d1fab...      | ✓
...

───────────────────────────────────────────
SUMMARY
───────────────────────────────────────────
Total Transactions:     157
Total Amount:           ₱245,890.50
Average Transaction:    ₱1,566.18
Highest Transaction:    ₱15,000
Period:                 3 months

───────────────────────────────────────────
This report is generated from immutable
Stellar blockchain records. Verify any
transaction by clicking the link above.
═══════════════════════════════════════════
```

**Technical Notes:**
- Frontend: Use `jsPDF` + `html2canvas` to generate PDF
- Backend: Query all anchored transactions and compile report
- File naming: Store on device (download) or Supabase Cloud Storage

---

### Requirement 8: Mobile-First, Low-Connectivity App

**User Story:** As a Filipino merchant using a low-end Android phone, I want the app to work smoothly even on slow internet so that I don't lose transaction data.

**Acceptance Criteria:**

- [ ] WHEN the app is accessed on a mobile browser (375px+) THEN the UI SHALL render responsively and be touch-friendly.
- [ ] WHEN the app is used on 2G/3G internet THEN it SHALL cache data locally and sync when connection improves.
- [ ] WHEN a payment is recorded while offline THEN the system SHALL queue it locally and sync it when online.
- [ ] WHEN data is syncing THEN the UI SHALL show "Syncing..." but allow the merchant to continue using the app.
- [ ] WHEN a merchant has poor connectivity THEN critical screens (Home, History) SHALL load within <3 seconds.
- [ ] WHEN the app loads THEN it SHALL show skeleton placeholders (not spinners) for better perceived performance.
- [ ] WHEN data is unavailable THEN the app SHALL show the last cached state rather than a blank screen.

**Performance Targets:**
- Lighthouse score: 85+ (PWA optimized)
- Core Web Vitals: LCP <2.5s, FID <100ms, CLS <0.1
- Offline-first: Service worker for caching
- Minimal bundle: <1.5 MB (important on slow data plans)

**Technical Notes:**
- Framework: React (web) or React Native (mobile app, post-MVP)
- State: Zustand or Zustand + localStorage for offline persistence
- Caching: Service worker + React Query

---

### Requirement 9: Receipt OCR Scanning (Optional, Post-MVP)

**User Story:** As a merchant, I want to scan or upload a receipt and have payment details auto-filled so that I reduce manual entry errors.

**Acceptance Criteria:**

- [ ] WHEN the merchant clicks "Scan Receipt" THEN the system SHALL open the camera or file picker.
- [ ] WHEN an image or PDF is selected THEN the system SHALL run OCR to extract text.
- [ ] WHEN OCR is complete THEN the system SHALL use LLM to parse: supplier name, amount, date, item descriptions.
- [ ] WHEN parsing is successful THEN the system SHALL auto-populate the payment form with extracted values.
- [ ] IF confidence is low THEN the system SHALL show raw extracted text for manual correction.
- [ ] WHEN the merchant confirms the fields THEN the system SHALL log the transaction as usual.

**Status:** Not implemented in MVP. Planned for post-MVP (Q2 2027).

**Implementation Plan (Future):**
- OCR: Tesseract.js (open-source) or Google Vision API
- LLM extraction: OpenAI GPT-4 Vision API
- Confidence threshold: 80% to auto-populate

---

### Requirement 10: Testnet Deployment & Demo Flow

**User Story:** As a developer or hackathon judge, I want to see the full platform running end-to-end on Stellar testnet so that I can verify the product works as described.

**Acceptance Criteria:**

- [ ] WHEN the Soroban contract is built THEN it SHALL compile to a `.wasm` file.
- [ ] WHEN the contract is deployed to testnet THEN it SHALL be registered with a unique `CONTRACT_ID`.
- [ ] WHEN the backend is running on Railway THEN it SHALL accept REST API calls and invoke the smart contract.
- [ ] WHEN the frontend is deployed to Vercel THEN it SHALL connect to the testnet backend and Stellar Horizon API.
- [ ] WHEN the full flow is executed THEN it SHALL complete in under 3 minutes: signup → QR → payment → anchor → export.
- [ ] WHEN `cargo test` is run on the contract THEN all 5 tests SHALL pass: happy path, unauthorized caller, state verification, anchor confirmation, expiry handling.
- [ ] WHEN the demo video is recorded THEN it SHALL show all steps clearly with timing visible.

**Demo Checklist:**
- [ ] Contract deployed, CONTRACT_ID saved to `.env`
- [ ] Test merchant account created, funded via Friendbot
- [ ] Backend running on Railway (public URL)
- [ ] Frontend deployed to Vercel (public URL)
- [ ] E2E test: create wallet → generate QR → log payment → anchor → export → verify on Stellar Expert
- [ ] Demo video recorded and backed up

**Technical Notes:**
- Contract tests: `cargo test` (5 tests minimum)
- Backend tests: `npm test` (API routes)
- Frontend tests: `npm test` (React components)
- Deployment: Vercel (frontend) + Railway (backend) + Stellar testnet (contract)

---

## Technical Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│         Mobile App / Web Browser (React/React Native)   │
│  Login · Wallet · QR Generator · Transaction History    │
│  Export Report · Balance Display                        │
└────────┬─────────────────────────────┬─────────────────┘
         │ REST/HTTPS                  │ WebSocket
    ┌────▼──────────────┐    ┌────────▼─────────────┐
    │   Backend API     │    │  Supabase Realtime   │
    │   (Node/Fastify)  │    │   (Live balance)     │
    │                   │    │                      │
    │  • Auth (OTP)     │    │  • transactions      │
    │  • Wallet create  │    │  • merchants         │
    │  • Payment log    │    │  • balance stream    │
    │  • QR generation  │    └──────────────────────┘
    │  • Tx history     │
    │  • PDF export     │
    └────┬─────────────┬┘
         │ HTTPS       │ HTTPS
    ┌────▼─────┐  ┌────▼────────────────────┐
    │ Supabase  │  │  Stellar Network        │
    │PostgreSQL │  │  (Testnet/Mainnet)      │
    │           │  │                         │
    │ • auth    │  │  ┌──────────────────┐   │
    │ • users   │  │  │ Soroban Contract │   │
    │ • txs     │  │  │ (Audit Ledger)   │   │
    │ • Vault   │  │  │                  │   │
    │           │  │  │ • anchor_tx()    │   │
    │           │  │  │ • get_tx()       │   │
    │           │  │  │ • Events         │   │
    │           │  │  └──────────────────┘   │
    │           │  │                         │
    │           │  │  ┌──────────────────┐   │
    │           │  │  │  Horizon API     │   │
    │           │  │  │ • Balances       │   │
    │           │  │  │ • Transactions   │   │
    │           │  │  │ • Explorer links │   │
    │           │  │  └──────────────────┘   │
    └───────────┘  └────────────────────────┘
```

### Tech Stack

| Layer | Technology | Rationale |
|---|---|---|
| **Frontend** | React + TypeScript + Vite | Fast build, Stellar SDK support, mobile-optimized |
| **State** | Zustand + React Query | Minimal boilerplate, real-time subscriptions |
| **Styling** | Tailwind CSS | Rapid mobile-first development |
| **Backend** | Node.js 20 + Fastify 4 | Lightweight, schema-first, Stellar SDK support |
| **Database** | Supabase (PostgreSQL) | Auth + Realtime + Vault built-in |
| **Smart Contract** | Rust + Soroban SDK | Native to Stellar, type-safe, low fees |
| **Hosting** | Vercel (frontend) + Railway (backend) | Zero-config deploy, public URLs in minutes |
| **QR Standard** | QR Ph (EMVCo Tag 26) | BSP-mandated, judges recognize it |
| **Network** | Stellar testnet (MVP) | Public, funded via Friendbot, no mainnet risk |

### Data Flow (Transaction Anchoring)

```
Customer scans merchant QR and sends payment
    ↓
Stellar network receives payment → settles in ~5 seconds
    ↓
Horizon API detects incoming transaction (event listener)
    ↓
Backend receives webhook: {merchant_id, amount, tx_hash}
    ↓
Backend: INSERT into Supabase `transactions` table (pending)
    ↓
Backend: Call Soroban `anchor_tx(merchant_id, amount, channel, timestamp)`
    ↓
Soroban: Stores TxRecord in persistent storage, emits event
    ↓
Backend: Receives Soroban event, updates Supabase with `stellar_tx_hash` + `soroban_ledger`
    ↓
Supabase Realtime emits update
    ↓
Mobile app receives real-time update: "Transaction ₱2,500 confirmed ✓"
    ↓
UI displays: "Verified on Stellar Explorer" with clickable link
```

---

## Success Metrics

### Adoption Metrics (Post-MVP)

| Metric | Target | Timeline |
|---|---|---|
| Active merchants | 500–2,000 | 6 months |
| Total transaction volume | ₱50M+ | 6 months |
| Average transaction size | ₱1k–3k | Initial |
| Monthly active users | 40%+ retention | 3 months |
| NPS (Net Promoter Score) | 60+ | 3 months |
| Merchants getting formal credit | 20%+ | 12 months |

### Technical Metrics (MVP)

| Metric | Target | Notes |
|---|---|---|
| Contract test coverage | 95%+ | All happy paths + edge cases |
| Demo end-to-end time | <3 minutes | Full flow: signup → export |
| Transaction anchor latency | <10 seconds | From payment to blockchain confirmation |
| Mobile Lighthouse score | 85+ | Performance, accessibility, PWA |
| API availability | 99.9% | Horizon + Supabase uptime |
| App load time (4G) | <2 seconds | First contentful paint |

### UX Metrics

| Metric | Target | Measurement |
|---|---|---|
| Task success rate (signup to QR) | 95%+ | % users complete without errors |
| Time to generate QR | <1 minute | From signup to printable QR |
| Error clarity (5/5) | 4.5/5 | User feedback on error messages |
| Usability (SME feedback) | 4.5/5 | Usability testing with merchants |
| Feature adoption (export report) | 40%+ | % of users who export at least once |

---

## Timeline & Roadmap

### Phase 1: MVP Development (2 weeks)

| Milestone | Duration | Deliverables |
|---|---|---|
| **Sprint 1: Contract & Backend** | 4 days | Soroban contract (anchor_tx, get_tx), Node/Fastify API skeleton, Supabase schema |
| **Sprint 2: Frontend Foundation** | 3 days | React app, wallet creation flow, QR generation, Stellar SDK integration |
| **Sprint 3: Core Flows** | 5 days | Payment recording, real-time balance, transaction history, export PDF |
| **Sprint 4: Polish & Demo** | 2 days | Mobile responsiveness, offline-first caching, demo video, documentation |

### Phase 2: Post-MVP Roadmap (Months 2–12)

| Quarter | Milestone | Features |
|---|---|---|
| **Q3 2026** | Mainnet Launch | Migrate to Stellar mainnet, real anchor on-ramps (GCash API) |
| **Q3 2026** | Analytics Dashboard | Merchant KPIs, category tracking, spending patterns |
| **Q4 2026** | GCash & Maya Integration | Direct API for automated payment syncing, no manual entry |
| **Q4 2026** | Mobile App (React Native) | iOS + Android app store presence, offline transaction queueing |
| **Q1 2027** | Invoice OCR | Alibaba/Shopify invoice parsing, receipt scanning, auto-population |
| **Q1 2027** | Credit Scoring | On-chain credit identity, loan pre-qualification, lender API |
| **Q2 2027** | BIR Integration | Tax filing automation, quarterly report generation |
| **Q2 2027** | BSP VASP License | Regulatory approval for mainnet, full compliance |

---

## Constraints & Assumptions

### Constraints

| Category | Constraint | Impact |
|---|---|---|
| **Regulatory** | MVP is testnet only; no real money | Limits go-to-market but de-risks regulatory issues |
| **Network** | Stellar testnet; no mainnet until approval | Demo only; no real settlement for MVP |
| **Stablecoin** | XLM testnet (free); no real USD | MVP is functional; mainnet will add USDC/PHPSC |
| **Wallet Support** | Freighter + standard Stellar wallets | Simple integration but limits audience initially |
| **On-Ramp** | None in MVP (testnet); anchors needed post-MVP | MVP uses Friendbot funding; mainnet needs real fiat entry |
| **KYC/AML** | None in MVP (testnet doesn't require) | Post-MVP will add compliance |
| **Language** | English only (MVP) | Expansion to Tagalog post-MVP |

### Assumptions

| Assumption | Rationale | Risk |
|---|---|---|
| 80% of target merchants have smartphones | Mobile-first strategy depends on this | Low (85%+ smartphone penetration in PH urban/peri-urban) |
| Stellar testnet will remain stable | Demo reliability depends on uptime | Low (Stellar Foundation guarantees 99.9%) |
| XLM will remain low-fee | Cost model assumes <0.01 USD per tx | Low (Stellar protocol design ensures this) |
| Merchants will trust blockchain | Adoption depends on understanding immutability | Medium (education + community needed) |
| Lenders will accept Audsie reports | Credit access depends on lender adoption | Medium (pilot partnerships required) |
| GCash/Maya will provide APIs (post-MVP) | Roadmap depends on integrations | High (requires partnerships, regulatory approval) |

---

## Out of Scope (MVP)

The following are explicitly **not required** for the MVP demo:

### Features

- [ ] GCash / Maya / Bank API integration (use manual entry for MVP)
- [ ] Receipt OCR scanning (Alibaba, Shopify invoice parsing)
- [ ] Category auto-tagging (manual categorization or none in MVP)
- [ ] CSV export or accounting software sync (QuickBooks, Wave)
- [ ] Multi-merchant management (single merchant per account)
- [ ] Supplier/vendor management module
- [ ] Expense tracking (income only)
- [ ] Payroll or staff management
- [ ] Multi-language support (English only)
- [ ] Dark mode

### Compliance & Regulatory

- [ ] KYC/AML verification
- [ ] BSP VASP licensing
- [ ] BIR tax filing automation
- [ ] Lender/bank integration APIs
- [ ] Transaction reporting to government

### Performance Optimization

- [ ] Contract optimization (functional, not gas-optimized)
- [ ] GraphQL API (REST sufficient)
- [ ] Advanced caching strategies (basic caching OK)
- [ ] CDN acceleration (Vercel default CDN adequate)

### Advanced Features

- [ ] On-chain credit scoring
- [ ] Automated loan pre-qualification
- [ ] Merchant-to-merchant payments (send flow)
- [ ] Bulk dispute resolution UI
- [ ] Merchant referral program

---

## Definitions & Glossary

| Term | Definition |
|---|---|
| **MSME** | Micro, Small, and Medium Enterprise; 1–199 employees |
| **Soroban** | Stellar's smart contract runtime; enables immutable, auditable logic on blockchain |
| **QR Ph** | BSP-compliant QR code standard (EMVCo Tag 26); widely used in Philippine payments |
| **Anchor** | Entity that converts fiat (PHP) to/from stablecoins on Stellar |
| **SEP** | Stellar Enhancement Proposal; technical standards for interoperability |
| **Trustline** | Authorization for a Stellar account to hold a specific asset |
| **Testnet** | Stellar Test Network; free XLM, no real value, for development |
| **Mainnet** | Stellar Production Network; real assets, actual value |
| **Stellar Expert** | Public blockchain explorer for Stellar transactions; used for verification |
| **OTP** | One-Time Password; SMS-based authentication |
| **JWT** | JSON Web Token; secure authentication method used by backend |

---

## Appendix: Demo Script (3-Minute Flow)

### Setup (Pre-Demo)
- Merchant account created on testnet
- Account funded with ~50 XLM via Friendbot
- Backend running on Railway (public URL)
- Frontend deployed on Vercel (public URL)

### Demo Script

**[0:00–0:30] — Signup & Wallet Creation**
```
"I'm a sari-sari store owner in the Philippines. 
I want to unify all my payments in one place..."
(Click "Sign Up")
(Enter phone number: +63 9XX XXX XXXX)
(Receive OTP, enter it)
→ System creates Stellar wallet automatically
→ Display: "Your Wallet is Ready! Balance: 50 XLM (₱2,500)"
```

**[0:30–1:00] — QR Code Generation**
```
"Now I'll generate a QR code my customers can scan to pay me..."
(Click "Generate QR")
→ Display full-screen QR code
(Click "Print" or "Share")
→ Show printed QR or QR shared on WhatsApp
```

**[1:00–1:30] — Payment Recording**
```
"A customer scans my QR and sends 100 XLM as payment..."
(Simulate payment: Backend receives tx, logs to database)
→ Display: "New transaction: 100 XLM (₱5,000)"
→ Show "Anchoring to Stellar..." (spinning loader)
→ After ~10 seconds: "Verified ✓ Stellar Explorer link appears"
```

**[1:30–2:00] — Transaction History**
```
"Here's my transaction history with all payments unified..."
(Click "History")
→ Display table: Date | Amount | Channel | Verified
→ Show multiple transactions with Stellar Explorer links
→ Click one transaction → show details + explorer verification
```

**[2:00–2:30] — Audit Report Export**
```
"I can export a verified report showing all my income..."
(Click "Export Report")
→ PDF generates in browser
(Click "Download")
→ Save file: "Audsie_AuditReport_Maria_20260521.pdf"
→ Show PDF opened: BIR-ready table of all transactions
```

**[2:30–3:00] — Recap**
```
"In under 3 minutes, I created a blockchain-backed financial 
ledger that proves my income. No bank fees. No manual reconciliation. 
Now I can apply for a real loan using this verified report."
```

---

## Sign-Off

**Product Owner:** [TBD]  
**Engineering Lead:** [TBD]  
**Design Lead:** [TBD]  

**Approval Date:** [TBD]  
**Last Updated:** 2026-05-21  
**Version:** 1.0.0 — Ready for Development

---

*This PRD is a living document. Updates will be tracked in the revision history below.*

### Revision History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0.0 | 2026-05-21 | — | Initial release; 10 requirements, technical architecture, 3-minute demo script |

