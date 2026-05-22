# Run & Test Guide — Audsie MVP

**Date:** 2026-05-21
**Target:** Run, verify, and test the full Audsie stack locally (contract + frontend) before deployment.

---

## Prerequisites

- Windows PowerShell
- Node.js v18+ and npm
- Rust toolchain (rustup + cargo)
- wasm target: `wasm32-unknown-unknown`
- Stellar CLI installed and configured for `testnet`
- Browser with Stellar wallet extension (Freighter recommended)
- Repository path: `C:\Users\Kiel\Desktop\AudSie_ver0_pG`

---

## 0. One-time environment setup

Open PowerShell as your regular user and run:

```powershell
# Ensure wasm target available
rustup target add wasm32-unknown-unknown

# (Optional) verify Stellar CLI
stellar --version
stellar keys ls
```

If `stellar` is not installed, install per Stellar docs: https://github.com/stellar/stellar-core or your package manager.

---

## 1. Build smart contract (Rust)

```powershell
cd C:\Users\Kiel\Desktop\AudSie_ver0_pG\contract
# Build native release (verifies compilation)
cargo build --release

# Build WASM artifact for deployment
cargo build --target wasm32-unknown-unknown --release

# Confirm artifact exists
Get-Item target\wasm32-unknown-unknown\release\audsie_contract.wasm
```

Expected: `audsie_contract.wasm` present. If compilation fails, fix errors shown by cargo.

---

## 2. (Optional) Run Rust tests

```powershell
cd C:\Users\Kiel\Desktop\AudSie_ver0_pG\contract
cargo test
```

Note: Some tests may rely on specific nightly or macros. If `cargo test` fails but `cargo build --target wasm32-unknown-unknown --release` succeeds, you can proceed.

---

## 3. Deploy contract to Soroban testnet

Replace `<SECRET>` with your deployer secret key (keep it private).

```powershell
cd C:\Users\Kiel\Desktop\AudSie_ver0_pG\contract
$SECRET = '<SECRET>'
stellar contract deploy --wasm target/wasm32-unknown-unknown/release/audsie_contract.wasm --source-account $SECRET --network testnet --network-passphrase "Test SDF Network ; September 2015"
```

What to look for:
- CLI prints `✅ Deployed!` and a `CONTRACT_ID` (e.g., `CAKQ...`).
- CLI prints Stellar Explorer links. Save the `CONTRACT_ID` and explorer links.

If deploy fails with insufficient balance, fund the account using Friendbot:

```powershell
start "https://friendbot.stellar.org?addr=<PUBLIC_KEY>"
```

---

## 4. Update local environment with deployed contract ID

Edit the workspace `.env` to set the deployed ID (or update `frontend/.env` if present).

Set these values (example):

```
CONTRACT_ID=<DEPLOYED_CONTRACT_ID>
VITE_CONTRACT_ID=<DEPLOYED_CONTRACT_ID>
```

Note: Do NOT commit secrets to Git.

---

## 5. Install and run frontend (development)

```powershell
cd C:\Users\Kiel\Desktop\AudSie_ver0_pG\frontend
npm install   # first time only
npm run dev
```

Open: `http://localhost:5173`

Verify:
- App loads without build errors
- Header shows `Login` control

---

## 6. Manual E2E via GUI (recommended)

1. Connect wallet
   - Click `Login` in header and approve with Freighter (or your wallet)
   - Confirm wallet public key appears in Dashboard

2. Initialize merchant (auto on first connect)
   - Watch status bar for "Merchant initialized on chain" or simulation message

3. Record transactions
   - Ledger → "Create new transaction" → fill fields → `Add Transaction`
   - New transaction appears in Incoming list

4. Tag transactions
   - Drag transaction into category bucket (Revenue/Supplies/Rent)
   - Transaction moves to categorized list; status shows tagging

5. Create custom category
   - Add category via form; confirm it appears in buckets

6. Sync on-chain ledger
   - Click `Sync on-chain ledger`; AuditLog should populate with chain events

7. Export reports
   - Export → `Export PDF` and `Download CSV` → confirm files downloaded and contain data

---

## 7. Optional: Invoke contract methods via CLI

Examples (adjust args as needed):

```powershell
# Initialize merchant via CLI
$SECRET='<SECRET>'
$MERCHANT_PUB='<MERCHANT_PUBLIC>'
stellar contract invoke --contract-id <DEPLOYED_CONTRACT_ID> --source-account $SECRET --network testnet --network-passphrase "Test SDF Network ; September 2015" -- initialize_merchant --merchant $MERCHANT_PUB

# Record transaction via CLI (example numeric encodings may vary)
stellar contract invoke --contract-id <DEPLOYED_CONTRACT_ID> --source-account $SECRET --network testnet --network-passphrase "Test SDF Network ; September 2015" -- record_transaction --merchant $MERCHANT_PUB --amount 100000000 --channel Mobile --timestamp 1672531200
```

If unsure about invoke arg names, prefer UI which uses `useSoroban` wrappers.

---

## 8. Build production frontend (after `.env` update)

```powershell
cd C:\Users\Kiel\Desktop\AudSie_ver0_pG\frontend
npm run build
# Optional preview
npm run preview
```

Verify: `dist/` directory present and `index.html` loads in preview URL.

---

## 9. Deploy frontend to Vercel (optional)

Using Vercel CLI:

```powershell
cd C:\Users\Kiel\Desktop\AudSie_ver0_pG\frontend
npm install -g vercel
vercel deploy --prod
```

Or push to GitHub and connect repo to Vercel; set the environment variables in Vercel dashboard.

---

## Verification Checklist

- [ ] `audsie_contract.wasm` exists at `target\wasm32-unknown-unknown\release\`
- [ ] `stellar contract deploy` returned `Deployed! <CONTRACT_ID>`
- [ ] `.env` updated with deployed `CONTRACT_ID`
- [ ] `npm run dev` loads app at `http://localhost:5173`
- [ ] Wallet connects and shows public key in Dashboard
- [ ] Add transaction, tag, create category flows work
- [ ] `Sync on-chain ledger` populates AuditLog
- [ ] Exports (PDF/CSV) download correctly

---

## Troubleshooting (common issues)

- "network passphrase missing": include `--network-passphrase "Test SDF Network ; September 2015"` or set `STELLAR_NETWORK=testnet`.
- "Account not found": fund deployer or merchant via Friendbot.
- Events not appearing: wait a few seconds for RPC to index, then click `Sync on-chain ledger`.
- Frontend not reflecting contract changes: restart dev server or rebuild production after `.env` update.
- `cargo test` failing due to macros: ignore if WASM builds successfully; tests may require nightly.

---

## Next steps after verification

- Deploy frontend to Vercel and run E2E tests against the public URL.
- Record demo video using `DEMO_SCRIPT.md` once public URL is available.

---

**If you want, I can now walk you step-by-step interactively — tell me when you run the first command and paste the output.**
