# Audsie Demo Script

**Target Duration:** 5 minutes  
**Audience:** Investors, Tech Leads, Product Stakeholders  
**Environment:** Live testnet deployment or local demo  

---

## Demo Overview

**Title:** Audsie - An SME Blockchain Wallet with Audit-Ready Transaction Management

**Elevator Pitch (30 sec):**
> Audsie is a secure, audit-ready transaction wallet built for SMEs in developing markets. It combines Stellar blockchain security with intuitive UI for real-time transaction categorization and auditable event logs. Every transaction is immutably recorded on-chain via Soroban smart contracts, providing cryptographic proof of business activity.

---

## Pre-Demo Checklist

- [ ] Testnet account funded (minimum 50 XLM)
- [ ] Contract deployed and tested
- [ ] Frontend running (http://localhost:5173 or Vercel URL)
- [ ] Browser console open (for showing contract events)
- [ ] Sample transactions pre-staged in demo account
- [ ] Wallet extension installed and ready to approve
- [ ] Screen recording software ready (backup video recorded)
- [ ] WiFi stable (test connection before demo)
- [ ] Slides prepared (5-7 slides with product visuals)

---

## Scene 1: Welcome & Context (0:00 - 0:30)

**Timing:** 30 seconds

**Speaker Notes:**
> "Today I want to show you Audsie, a blockchain-based wallet solving a real problem for small and medium enterprises in developing markets like the Philippines.
>
> The challenge: SMEs struggle with audit compliance and lack trust in digital financial records. They often resort to paper ledgers or untracked mobile payments.
>
> Our solution: Cryptographically verified transaction records on the Stellar blockchain, with a user-friendly interface that makes categorization instant and auditing automatic."

**Action:**
- Show slide with Audsie branding and problem statement
- Keep tone confident and problem-focused

---

## Scene 2: Dashboard Overview (0:30 - 1:00)

**Timing:** 30 seconds

**Speaker Notes:**
> "Let me walk through the Audsie wallet. Here's the dashboard — we see the merchant balance in XLM, equivalent PHP value, and a summary of transactions."

**Action:**
1. Navigate to `http://deployed-url` (or localhost:5173)
2. Show Dashboard tab (default view)
3. Point out key metrics:
   - Balance in XLM and PHP equivalent
   - Transaction count
   - Category count
   - Tagged transaction count
4. Say: *"Notice how balance is tracked in both cryptographic assets (XLM) and local currency (PHP) for accessibility."*

**Expected Screen State:**
```
Balance: 45.50 XLM
Equivalent PHP value: ₱2,275

Transactions: 12 | Categories: 5 | Tagged: 10
```

---

## Scene 3: Ledger Workspace - Recording Transactions (1:00 - 2:00)

**Timing:** 60 seconds

**Speaker Notes:**
> "Now let's see how transactions are recorded. I'll add a few real-world transactions and categorize them."

**Action:**
1. Click "Ledger" tab
2. Show the Incoming Transactions section (left)
3. Fill "Create new transaction" form with sample data:
   - **Merchant:** "Metro Manila Supplies"
   - **Amount:** 350.00
   - **Channel:** "Mobile"
4. Click "Add Transaction"
5. Verify transaction appears in Incoming list
6. Show Soroban status message: *"Recorded TX-001 on chain"*
7. Repeat for 2-3 more transactions (speed up for time):
   - "Cafe Manila" | 240.50 | POS
   - "Office Rent PH" | 1200.00 | Bank

**Key Point to Emphasize:**
> "Every transaction is recorded on the Stellar blockchain in real-time. The transaction ID, amount, and timestamp are immutable proof of the business event."

**Expected Screen State:**
- 3-4 transactions in "Incoming transactions" list
- Status bar shows latest transaction recorded
- No errors in console

---

## Scene 4: Categorization via Drag-Drop (2:00 - 2:40)

**Timing:** 40 seconds

**Speaker Notes:**
> "Here's where Audsie differs from basic wallets: we make categorization instant. Simply drag a transaction into a category bucket. Let's categorize these transactions:"

**Action:**
1. Show existing categories in middle column:
   - Revenue (green)
   - Supplies (violet)
   - Rent (orange)
2. Drag "Metro Manila Supplies" → Supplies category
3. Show transaction moves to categorized list (right side)
4. Show Soroban status: *"Tagged TX-001 as category Supplies"*
5. Drag "Office Rent PH" → Rent category
6. Point to AuditLog on right: *"See how the event appears here? Immutable proof of the tag."*

**Key Point:**
> "Categorization happens on-chain. We're not just storing local records — we're creating verifiable evidence of transaction categorization for audits."

**Expected Screen State:**
- Categorized transactions appear in right column with category name
- AuditLog shows 2 new tag events
- Category bucket counts update

---

## Scene 5: Custom Category Creation (2:40 - 3:05)

**Timing:** 25 seconds

**Speaker Notes:**
> "What if you need a category that isn't predefined? Easy. Create a custom one."

**Action:**
1. Show "Add a new category" section below categorization area
2. Enter category name: "Marketing"
3. Click "Add category"
4. Show new category appears in category list
5. Show Soroban status: *"Created category Marketing on chain"*
6. Point to AuditLog: *"Again, immutable proof of category creation."*

**Key Point:**
> "Category structures are also on-chain, ensuring transparency and auditability."

**Expected Screen State:**
- "Marketing" category appears with new color
- AuditLog shows creation event
- New category available for tagging

---

## Scene 6: Ledger Sync & Audit Log (3:05 - 3:40)

**Timing:** 35 seconds

**Speaker Notes:**
> "One of Audsie's strongest features: the audit log. Every action is recorded and retrievable from the blockchain in real-time."

**Action:**
1. Click "Sync on-chain ledger" button at top
2. Show status updating: *"Syncing..."*
3. Wait for sync to complete (3-5 seconds)
4. Point to AuditLog (right side): *"This is the immutable record of all actions"*
5. Show AuditLog entries:
   - Merchant initialized
   - Transactions recorded (TX-001, TX-002, etc.)
   - Transactions tagged
   - Categories created
6. Explain: *"This audit trail is cryptographically signed. No record can be altered without cryptographic evidence."*

**Key Point:**
> "Unlike paper ledgers or disconnected apps, Audsie creates a permanent, verifiable record that regulators and auditors can trust."

**Expected Screen State:**
- AuditLog populated with 6-10 event entries
- Timestamps in chronological order
- Event descriptions clear and specific
- No errors or missing data

---

## Scene 7: Export & Reporting (3:40 - 4:15)

**Timing:** 35 seconds

**Speaker Notes:**
> "Finally, reporting. Audsie can export audit-ready reports in PDF or CSV — perfect for tax filing, audits, or investor reporting."

**Action:**
1. Click "Export" tab
2. Show "Export Reports" section
3. Click "Export PDF" button
4. Show PDF downloads (or show pre-prepared PDF)
5. Show PDF contains:
   - Audsie Audit Report header
   - Transaction count and category count
   - Sample transaction details
6. Say: *"You can send this to your accountant or upload to regulatory systems."*
7. Optionally click "Download CSV" to show CSV also works

**Key Point:**
> "Compliance doesn't have to be manual or expensive. Audsie handles the hard work — you focus on your business."

**Expected Screen State:**
- PDF generated and downloaded successfully
- PDF opens with transaction data
- CSV also available and downloadable

---

## Scene 8: Technical Validation & Q&A (4:15 - 5:00)

**Timing:** 45 seconds

**Speaker Notes:**
> "Under the hood, Audsie uses Stellar's Soroban smart contracts for transaction recording, RPC for real-time event retrieval, and React for a responsive frontend. The entire stack is open-source and auditable."

**Action:**
1. Open browser console (F12) to show contract events
2. Show console logs showing Soroban contract calls
3. Highlight key technical points:
   - Smart contract handles all business logic
   - Frontend syncs state from on-chain data
   - No centralized database — blockchain is the source of truth
4. **Transition to Q&A:**
   > "I'll now take questions. Key points to address:"
   - **Scalability:** Soroban can handle 100s of transactions per merchant per day
   - **Cost:** Transaction fees are <1¢ in USD value
   - **Security:** Private keys never leave user's device (Stellar wallet manages them)
   - **Offline Support:** Initial roadmap includes offline mode for transaction queueing
   - **Mobile:** Fully responsive, works on phones

**Optional: Show Technical Slide**
- Architecture diagram: Frontend → Soroban Contract → Stellar Blockchain
- Security model: Client-side encryption, custodial wallet model
- Roadmap: Mobile app, offline mode, multi-merchant orgs

---

## Q&A Prompts (Have Answers Ready)

### Q: Is the blockchain integration necessary or just marketing?
**A:** It's necessary because:
- Eliminates single-point-of-failure (no database to hack)
- Provides cryptographic proof (regulators accept this as legal evidence)
- Low cost for immutability (Soroban fees are negligible)
- Enables future features like multi-signature approval, audit-ready export

### Q: How do you handle private keys?
**A:** 
- Keys never leave the user's device
- Managed by Stellar wallet extension (Freighter, Albedo, etc.)
- Optional: Local PIN-based encryption for added security
- Users can export and back up keys securely

### Q: What if blockchain goes down?
**A:**
- App continues working in offline mode (local state)
- Transactions are queued and sync when connection restored
- Blockchain outages are extremely rare (Stellar 99.99% uptime)

### Q: How do you prevent fraud or double-spending?
**A:**
- Smart contract enforces one transaction per merchant per ID
- Cryptographic signatures prevent tampering
- Immutable event log makes any double-spend detectable
- Optional multi-sig for high-value transactions (future)

### Q: What about government compliance (KYC/AML)?
**A:**
- Audsie handles transaction recording; KYC handled by wallet provider
- Wallet providers (Stellar) already have KYC processes
- Audsie can integrate regulatory reporting (Phase 2)
- Privacy: blockchain records are pseudonymous until linked to KYC

---

## Post-Demo Talking Points

**For Investors:**
- TAM: 380M+ SMEs globally, highest concentration in Asia
- Revenue: SaaS subscription ($20-50/month per merchant)
- Competitive Advantage: Blockchain = trust + auditability + no server costs
- Unit Economics: Low CAC (viral via accountants), high LTV (audit-critical)

**For Developers:**
- Soroban SDK is production-ready for financial apps
- Rust + WebAssembly enables high-performance contracts
- Open-source integration libraries exist (stellar-sdk, soroban-cli)
- Testnet sandbox available for development

**For Regulators/Auditors:**
- Immutable record satisfies audit trail requirements
- Cryptographic proof eliminates dispute about record authenticity
- Export-to-standard-format capability (CSV, PDF, XML)
- Transparent smart contract logic (auditable code)

---

## Backup Plan (If Demo Fails)

**Fallback 1:** Pre-recorded video (< 5 min)
- Record exact demo flow before live session
- Have video ready on device
- Play if live demo has technical issues

**Fallback 2:** Static screenshots with narration
- Capture screens of each step
- Walk through screenshots while narrating
- Same timing and flow as live demo

**Fallback 3:** Slide-only explanation
- Revert to presentation-only mode
- Use sketches/diagrams to explain flow
- Offer live demo for interested parties after presentation

---

## Timing Breakdown

| Section | Duration | Cumulative |
|---------|----------|-----------|
| Welcome & Context | 0:30 | 0:30 |
| Dashboard Overview | 0:30 | 1:00 |
| Record Transactions | 1:00 | 2:00 |
| Categorize (Drag-Drop) | 0:40 | 2:40 |
| Custom Category | 0:25 | 3:05 |
| Audit Log & Sync | 0:35 | 3:40 |
| Export & Reporting | 0:35 | 4:15 |
| Technical + Q&A Intro | 0:45 | 5:00 |

**Total: 5 minutes (exactly)**

---

## Success Metrics

- ✅ All 7 transactions recorded without errors
- ✅ All transactions successfully tagged
- ✅ Custom category created and displayed
- ✅ AuditLog shows all events chronologically
- ✅ PDF exports without errors
- ✅ No visible console errors or timeouts
- ✅ Audience remains engaged (eye contact, questions at Q&A)
- ✅ Key messages reinforced (blockchain = trust, audit-ready, user-friendly)

---

## Notes for Presenter

- **Pacing:** Don't rush! Let visuals speak for 2-3 seconds between actions
- **Enthusiasm:** This is real technology solving real problems. Show passion
- **Jargon:** Avoid "smart contracts" jargon when possible; say "on-chain recording" or "blockchain proof"
- **Confidence:** If something doesn't work, calmly pivot to backup plan
- **Eye Contact:** Look at audience, not screen. Point with hand, not cursor
- **Questions:** Encourage questions; don't rush past them
- **Close:** End with clear CTA: "Interested? Let's talk next week about pilot rollout"

---

## Recording Instructions (for backup video)

**Setup:**
1. Open Audsie frontend in fullscreen (1920x1080 recommended)
2. Ensure sidebar/toolbars are hidden
3. Close all notifications
4. Use screen recording software: OBS Studio, Camtasia, or ScreenFlow

**Record:**
1. Hit record, introduce yourself
2. Follow the demo script exactly
3. Do 2-3 takes, keep best one
4. Edit if needed (trim intro/outro, add captions)
5. Export as MP4 (720p minimum)
6. Keep under 5 minutes

**Upload:**
- Store on Google Drive (shareable link)
- Also save locally as backup
- Name: `audsie-demo-2026-05-21.mp4`

---

