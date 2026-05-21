# Deployment Guide — Audsie Testnet MVP

This guide covers deploying Audsie to Stellar Testnet and Vercel CDN for the hackathon demo.

**Time to Deploy:** ~20 minutes

---

## Prerequisites

- `stellar-cli` installed
- `rustc` + `cargo` installed
- Node.js 18+
- GitHub account (for Vercel deployment)
- Stellar testnet keypairs (created in setup)

---

## Step 1: Deploy Soroban Contract

### 1.1 Build the WASM Binary

```bash
cd contract

# Build for WebAssembly
stellar contract build

# Verify the binary was created
ls -lh target/wasm32-unknown-unknown/release/audsie_audit.wasm
# Should show: ~100-200 KB
```

### 1.2 Deploy to Testnet

```bash
# Deploy the contract
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/audsie_audit.wasm \
  --source backend-dev \
  --network testnet

# Output will show:
# Successfully deployed contract: CXXX...XXXXXX
```

**Save the CONTRACT_ID** — you'll need it for the frontend.

### 1.3 Verify Deployment

```bash
# Check contract exists on testnet
stellar contract info --id CXXX... --network testnet --source backend-dev

# View on Stellar Expert
open https://stellar.expert/explorer/testnet/contract/CXXX...
```

---

## Step 2: Configure Frontend

### 2.1 Set Environment Variables

```bash
cd ../frontend

# Copy example env file
cp .env.local.example .env.local

# Edit .env.local and add your CONTRACT_ID
# VITE_CONTRACT_ID=CXXX...
```

### 2.2 Build Frontend

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Verify dist/ folder was created
ls -la dist/
# Should contain: index.html, assets/, etc.
```

---

## Step 3: Deploy to Vercel

### 3.1 Deploy via Vercel CLI

```bash
# Install Vercel CLI (if not already installed)
npm i -g vercel

# Deploy
cd frontend
vercel --prod

# Follow prompts:
# - Link to Vercel account (or create new)
# - Select project name: "audsie"
# - Framework preset: "Vite"
# - Build command: "npm run build"
# - Output directory: "dist"

# Wait for deployment to complete...
# You'll get a URL: https://audsie.vercel.app
```

### 3.2 Deploy via GitHub + Vercel (Recommended)

**1. Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit: Audsie MVP"
git branch -M main
git remote add origin https://github.com/yourname/audsie.git
git push -u origin main
```

**2. Connect to Vercel**
- Go to https://vercel.com/new
- Import GitHub repo "audsie"
- Framework preset: **Vite**
- Root directory: **frontend**
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables:
  ```
  VITE_CONTRACT_ID=CXXX...
  VITE_HORIZON_URL=https://horizon-testnet.stellar.org
  VITE_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
  VITE_NETWORK=testnet
  ```
- Click "Deploy"

Your frontend will be live at `https://audsie.vercel.app` (or custom domain).

---

## Step 4: Test Live Deployment

### 4.1 Open the App

```
https://audsie.vercel.app
```

### 4.2 Test Full Flow

1. **Signup:** Enter merchant name, create wallet, fund via Friendbot
2. **QR Code:** Generate and display QR code
3. **Payment:** (Manual test) Use Freighter wallet to send payment to merchant address
4. **Verify:** Check transaction history and Stellar Expert links

### 4.3 Check Contract Interactions

```bash
# Query contract on testnet
stellar contract invoke \
  --id CXXX... \
  --source merchant-test \
  --network testnet \
  -- \
  get_tx_count \
  --merchant_id merchant_001
```

---

## Step 5: Monitor & Troubleshoot

### 5.1 Vercel Dashboard

- Go to https://vercel.com
- Select "audsie" project
- View logs: **Deployments → Details → Logs**
- Check performance: **Analytics**

### 5.2 Frontend Logs

```bash
# Check browser console for errors
# Open DevTools → Console tab
```

### 5.3 Smart Contract Events

```bash
# Check Stellar Expert for contract calls
https://stellar.expert/explorer/testnet/contract/CXXX.../operations
```

### 5.4 Common Issues

| Issue | Solution |
|---|---|
| "Contract not found" | Verify CONTRACT_ID is correct; check it's deployed on testnet |
| "Friendbot request failed" | Wait a few seconds; try funding manually with different account |
| "Balance not updating" | Click "Refresh" button; Horizon API may be slow |
| "Deploy stuck at 50%" | Check Vercel build logs; may need to clear cache |

---

## Step 6: Prepare for Demo

### 6.1 Create Demo Merchant Account

```bash
# Manually create a test merchant account for demo
1. Open https://audsie.vercel.app
2. Sign up with name: "Demo Store"
3. Get the public key: GXX...
4. Send 100 XLM from your backend account via Freighter
5. Verify transaction appears in app
```

### 6.2 Record Demo Video

```bash
# Open app in full screen
open https://audsie.vercel.app

# Record with screen capture (QuickTime, OBS, etc.)
# Show:
#   1. Signup flow (30 sec)
#   2. QR code generation (20 sec)
#   3. Check Stellar Expert (20 sec)
#   4. Export PDF report (30 sec)
#   5. Verify transaction on explorer (20 sec)
# Total: 2 minutes

# Save as: audsie_demo.mp4
```

### 6.3 Create Demo Brief

```markdown
# Audsie MVP Demo — 3 Minutes

**Problem:** Filipino micro-merchants have no unified financial ledger.

**Solution:** Audsie creates a blockchain-backed wallet + audit platform.

**Key Steps:**
1. Signup with phone number (OTP)
2. System creates Stellar wallet (server-side)
3. Generate QR code for customers
4. Receive payments (anchored on-chain)
5. Export BIR-ready audit report

**Impact:**
- Merchant can now access formal credit
- Build credit history for loans
- Escape predatory informal lending (20–50% interest)
- Decentralized, transparent, immutable

**Live Demo:** https://audsie.vercel.app (Testnet)
**Contract:** https://stellar.expert/explorer/testnet/contract/CXXX...
```

---

## Step 7: Post-Deployment Checklist

- [ ] Frontend deployed to Vercel
- [ ] Contract deployed to Stellar Testnet
- [ ] `.env.local` has correct `VITE_CONTRACT_ID`
- [ ] All testnet accounts funded via Friendbot
- [ ] Test merchant account created and funded
- [ ] Full flow tested (signup → QR → payment → export)
- [ ] Demo video recorded (2–3 minutes)
- [ ] Stellar Expert links working
- [ ] PDF export generates correctly
- [ ] App responsive on mobile (375px+)
- [ ] All 5 contract tests passing

---

## Rollback / Revert

### If You Need to Redeploy

```bash
# Contract: Deploy new version (old version still on-chain)
cd contract
stellar contract build
stellar contract deploy ... # Get new CONTRACT_ID

# Frontend: Revert to previous deployment
# Go to Vercel dashboard → Deployments → Select previous version → Redeploy
```

---

## Performance Checklist

- [ ] Lighthouse score **85+** (PWA optimized)
- [ ] First Contentful Paint (FCP) **<2.5s** on 4G
- [ ] Largest Contentful Paint (LCP) **<2.5s**
- [ ] Cumulative Layout Shift (CLS) **<0.1**
- [ ] Contract invocation latency **<30 seconds**
- [ ] Balance refresh **<5 seconds** (Horizon API)

---

## Support

- **Discord:** [Audsie Community](https://discord.gg/audsie)
- **GitHub Issues:** https://github.com/yourname/audsie/issues
- **Email:** team@audsie.ph

---

**Last Updated:** 2026-05-21  
**Version:** 0.1.0 (Hackathon MVP)
