# E2E Test Guide - Audsie MVP

**Date:** 2026-05-21  
**Purpose:** Comprehensive end-to-end validation of Audsie wallet integration with Soroban contract

---

## Prerequisites

- Stellar testnet account with funded keypair (XLM balance > 10)
- Soroban RPC endpoint: `https://soroban-testnet.stellar.org`
- Contract ID deployed on testnet (or use existing test contract)
- Browser with Stellar Wallet extension (or similar DAPP-compatible wallet)
- Frontend running locally or deployed to Vercel

---

## Test Scenarios

### Scenario 1: Wallet Connection & Initialization

**Objective:** Verify wallet connects and merchant initializes on-chain

**Steps:**
1. Open Audsie frontend at `http://localhost:5173` or deployed URL
2. Click "Login" button in header
3. Select wallet provider (e.g., Freighter, Stellar Wallet)
4. Approve connection request in wallet extension
5. Verify wallet address appears in Dashboard > Wallet section
6. Check console for initialization event: `Merchant initialized on chain`
7. In Soroban status bar, confirm message shows initialization completed

**Expected Outcome:**
- ✅ Wallet address displays in Dashboard
- ✅ Status shows "Merchant initialized on chain" or "Merchant initialization simulated"
- ✅ Auto-sync triggers and populates transaction count from chain
- ✅ No console errors related to initialization

**Failure Criteria:**
- ❌ Wallet address not displayed
- ❌ Status shows error or "failed"
- ❌ TypeError in console related to RPC calls

---

### Scenario 2: Record Transaction

**Objective:** Verify transaction recording on-chain and local state sync

**Steps:**
1. Ensure wallet is connected (Scenario 1 completed)
2. Navigate to "Ledger" tab
3. Fill "Create new transaction" form:
   - Merchant: "Test Cafe"
   - Amount: 250.50
   - Channel: "Mobile"
4. Click "Add Transaction"
5. Verify transaction appears in "Incoming transactions" section
6. Check Soroban status: should show "Recorded TX-XXX on chain" or simulated
7. Wait 3 seconds, then click "Sync on-chain ledger" button
8. Check AuditLog on right side for new event message

**Expected Outcome:**
- ✅ Transaction appears with ID, merchant, amount, channel
- ✅ Soroban status updates with transaction ID
- ✅ AuditLog shows: "Recorded TX-001 for 250.500000 XLM via Mobile"
- ✅ Dashboard tab shows Transaction count incremented
- ✅ No console errors

**Failure Criteria:**
- ❌ Transaction doesn't appear
- ❌ Status shows "failed" without retry option
- ❌ Amount shows 0 or NaN
- ❌ AuditLog missing event

---

### Scenario 3: Tag Transaction with Category

**Objective:** Verify drag-drop category tagging and on-chain event recording

**Steps:**
1. Complete Scenario 2 (have uncategorized transaction)
2. Verify categories exist in middle column (Revenue, Supplies, Rent, etc.)
3. Drag the "Test Cafe" transaction from "Incoming transactions" to "Revenue" category bucket
4. Confirm transaction moves to categorized list
5. Check Soroban status: should show "Tagged TX-XXX on chain" or simulated
6. Check AuditLog for tagging event: "Tagged TX-001 as Revenue"
7. Verify category bucket shows count updated

**Expected Outcome:**
- ✅ Transaction moves to selected category bucket
- ✅ Soroban status updates with tagging confirmation
- ✅ AuditLog displays: "Tagged TX-XXX as [Category]"
- ✅ Category count increments in bucket header
- ✅ No errors in console

**Failure Criteria:**
- ❌ Transaction doesn't move after drag-drop
- ❌ Status shows error
- ❌ AuditLog missing tagging event
- ❌ Category count doesn't update

---

### Scenario 4: Create Custom Category

**Objective:** Verify custom category creation on-chain

**Steps:**
1. Navigate to "Ledger" tab
2. Scroll to "Add a new category" section
3. Enter category name: "Marketing"
4. Click "Add category"
5. Verify new category appears in middle column
6. Check Soroban status: should show "Created category Marketing on chain" or simulated
7. Check AuditLog: should show "Created category Marketing"
8. Tag an uncategorized transaction to the new category

**Expected Outcome:**
- ✅ New category appears with ID and name
- ✅ Soroban status confirms creation
- ✅ AuditLog shows creation event
- ✅ Transactions can be tagged to new category
- ✅ Dashboard category count increments

**Failure Criteria:**
- ❌ Category doesn't appear after creation
- ❌ Tagging to new category fails
- ❌ AuditLog missing creation event
- ❌ Status shows error

---

### Scenario 5: Export Reports

**Objective:** Verify PDF and CSV export functionality

**Steps:**
1. Navigate to "Export" tab
2. Verify "Export Reports" section shows with 2 buttons
3. Click "Export PDF" button
4. Verify PDF downloads with filename `audsie-audit-report.pdf`
5. Open PDF and verify:
   - Title: "Audsie Audit Report"
   - Transaction count listed
   - Category count listed
   - Sample transactions displayed (first 15)
6. Return to "Export" tab, click "Download CSV"
7. Verify CSV downloads with filename `audsie-audit-report.csv`
8. Open CSV in Excel/Google Sheets and verify:
   - Headers: ID, Merchant, Amount, Channel, Timestamp, Category
   - All transactions listed with correct data

**Expected Outcome:**
- ✅ Both PDF and CSV download successfully
- ✅ PDF contains all expected sections
- ✅ CSV opens in spreadsheet app with correct columns
- ✅ Data accuracy: amounts match, categories correct, timestamps valid

**Failure Criteria:**
- ❌ Downloads fail or produce corrupted files
- ❌ PDF missing sections
- ❌ CSV columns misaligned
- ❌ Data appears incorrect in exports

---

### Scenario 6: Sync On-Chain Ledger

**Objective:** Verify full ledger sync from chain after wallet reconnect

**Steps:**
1. Complete previous scenarios (multiple transactions, categories, tags)
2. Click "Sync on-chain ledger" button at top
3. Wait for sync to complete (button should show spinner)
4. Verify Soroban status updates
5. Check that:
   - All on-chain transactions populate
   - All on-chain categories appear
   - AuditLog shows all chain events (initialization, records, tags, categories)
   - Category names resolve from contract
6. Disconnect wallet and reconnect (or refresh page)
7. Verify auto-sync triggers and repopulates all state

**Expected Outcome:**
- ✅ Sync completes without errors
- ✅ All chain data appears in UI
- ✅ AuditLog shows chronological events
- ✅ Auto-sync on reconnect repopulates state
- ✅ Category names display correctly
- ✅ No duplicate events in AuditLog

**Failure Criteria:**
- ❌ Sync hangs or times out
- ❌ Status shows error
- ❌ Data doesn't appear after sync
- ❌ AuditLog duplicates events
- ❌ Category names show as "unknown"

---

### Scenario 7: Mobile Responsiveness

**Objective:** Verify UI is functional and usable on mobile viewports

**Steps:**
1. Open DevTools (F12) and enable device toolbar (Ctrl+Shift+M)
2. Select "iPhone 12/13" or similar mobile device preset
3. Test each tab:
   - **Dashboard:** Verify balance displays, stats visible, no horizontal scroll
   - **Ledger:** Verify drag-drop works, buttons responsive, inputs accessible
   - **Export:** Verify buttons clickable, downloads work
4. Test interactions:
   - Scroll ledger sections, verify no layout breaks
   - Drag transaction to category (may not work on touch, verify error handling)
   - Submit forms, verify validation messages display
5. Test landscape orientation:
   - Rotate device to landscape
   - Verify layout adapts, no horizontal scroll

**Expected Outcome:**
- ✅ All text readable without zoom
- ✅ Buttons clickable (min 44x44px touch target)
- ✅ No horizontal overflow/scroll needed
- ✅ Forms responsive and submittable
- ✅ Images/layouts scale properly
- ✅ Status bar visible at all times

**Failure Criteria:**
- ❌ Text too small or cut off
- ❌ Buttons overlapping or too small
- ❌ Horizontal scroll required
- ❌ Layout breaks at any viewport width
- ❌ Touch interactions don't work

---

## Automated Validation Checklist

- [ ] All TypeScript compiles without errors: `npm run build`
- [ ] No console errors during test scenarios
- [ ] Lighthouse score >= 80: `npm run build && lighthouse http://localhost:5173`
- [ ] All Soroban RPC calls respond within 5 seconds
- [ ] Contract methods return expected types (no parsing errors)
- [ ] Event parsing correctly decodes XDR data
- [ ] Category merge deduplicates correctly
- [ ] Timestamps format consistently (ISO 8601 or locale format)
- [ ] All href links in exported PDF are clickable
- [ ] CSV properly escapes quotes and commas in fields

---

## Performance Benchmarks

| Operation | Target | Status |
|-----------|--------|--------|
| Wallet connection | < 2s | TBD |
| Contract initialization | < 3s | TBD |
| Record transaction | < 2s | TBD |
| Tag transaction | < 2s | TBD |
| Full ledger sync | < 5s | TBD |
| PDF export (50 tx) | < 2s | TBD |
| CSV export (50 tx) | < 1s | TBD |
| Page load time | < 3s | TBD |

---

## Known Limitations / Future Enhancements

- Drag-drop currently PC/mouse only (no touch support for mobile drag-drop yet)
- Category deletion not yet implemented
- Transaction editing not yet implemented
- Real-time event streaming (polling only)
- Pagination for large transaction lists (currently loads all in memory)

---

## Test Results

**Date:** _________  
**Tester:** _________  
**Environment:** Local / Testnet / Mainnet  
**Browser:** _________

### Passed Scenarios
- [ ] Scenario 1: Wallet Connection
- [ ] Scenario 2: Record Transaction
- [ ] Scenario 3: Tag Transaction
- [ ] Scenario 4: Create Category
- [ ] Scenario 5: Export Reports
- [ ] Scenario 6: Sync Ledger
- [ ] Scenario 7: Mobile Responsiveness

### Issues Found
(Document any failures or unexpected behavior)

---

## Sign-Off

- **QA Lead:** _________ **Date:** _________
- **Product Owner:** _________ **Date:** _________

