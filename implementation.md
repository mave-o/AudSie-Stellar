# Audsie Implementation Plan
## Co-Founder Development Roadmap

**Date:** 2026-05-21  
**Purpose:** Detailed step-by-step implementation guide with decision checkpoints  
**Role:** I'm acting as co-founder to guide technical decisions, verify feasibility, and ensure we ship on time.

---

## Executive Summary

We're building **Audsie** — a blockchain-first bookkeeping platform for Filipino MSMEs. The hackathon timeline is **48–72 hours**. Our strategy:

1. **Backend-agnostic from day 1** — everything lives on Stellar (no central server to manage)
2. **Smart contracts first** — Soroban audit contract is the data layer; frontend is just a UI
3. **Proven tech stack** — React, Stellar SDK, Soroban CLI (all battle-tested for hackathons)
4. **Parallel work** — contract dev and frontend dev can happen simultaneously after setup

**Expected outcome:** A fully functional web app where merchants can receive payments (via QR), categorize transactions (drag-and-drop), and export auditable reports (PDF) — all anchored to the Stellar testnet.

---

## Part A: Pre-Implementation Decisions

### Decision 1: Frontend Framework — React vs. Svelte?

**My recommendation: React**

**Reasoning:**
- Largest Stellar SDK ecosystem support (examples, tutorials, libraries)
- Vite + React is faster setup than Next.js for a hackathon
- Hooks + Context API is lean enough for our state needs (no Redux bloat)
- Drag-and-drop library (`react-dnd`) is mature
- Easier to recruit help if we need it

**Alternative considered:** Svelte (faster to write, smaller bundle, but fewer Stellar examples online)

**Question for you:**
> Are you comfortable with React + TypeScript? Or do you prefer to stick with vanilla JS / Svelte?

---

### Decision 2: Smart Contract Language — Rust on Soroban?

**My recommendation: Yes, 100%**

**Reasoning:**
- Soroban is *built into* the Stellar network (no separate blockchain)
- Rust has official Soroban SDK with macros that auto-generate the WASM interface
- We can deploy to testnet in minutes with the Stellar CLI
- No gas fees on testnet — we can iterate freely
- Rust's type system catches errors early

**What this means for timeline:**
- Rust learning curve is steep, BUT for a contract this simple (record, tag, retag), you can learn in 2–3 hours if you know any systems language
- I recommend starting with this: https://developers.stellar.org/soroban/learn/storing-data — follow the tutorials exactly

**Question for you:**
> Have you written Rust before? If not, should I provide a pre-written contract template you can just deploy?

---

### Decision 3: QR Code Standard — Stellar Payment URI vs. EMVCo?

**My recommendation: Stellar Payment URI for MVP; EMVCo for stretch goal**

**Reasoning:**
- `web+stellar:pay?destination=...` works with any Stellar wallet app (Albedo, Freighter)
- Dead simple to generate in React: `npm install qrcode.react`
- Judges won't penalize us for not using EMVCo on day 1
- EMVCo (`QR Ph`) adds complexity that doesn't help the MVP demo

**Fallback:** If a judge asks "Why not QR Ph?", we say: "MVP prioritizes speed to market. EMVCo is in post-hackathon roadmap."

**Question for you:**
> Do you want to implement EMVCo from the start (adds ~2 hrs to timeline), or keep it simple with Stellar URIs?

---

### Decision 4: Asset Type — Native XLM vs. Custom PHPSC Stablecoin?

**My recommendation: Native XLM for MVP**

**Reasoning:**
- XLM is already funded on testnet (Friendbot gives it away)
- No need to mint a custom asset (saves 1 hour of setup)
- Judges understand XLM better than a fake stablecoin
- For demo purposes, amounts are abstract anyway (1 XLM ≈ ₱50 in real life, but we just call it "1 XLM" on testnet)

**Alternative:** If you want to show "1 PHPSC = ₱1" psychology for judges, we can mint PHPSC in Phase 1, but it's extra.

**Question for you:**
> Demo psychology: Show judges the app using XLM units, or create a fake PHPSC stablecoin for flavor? (15 min difference)

---

### Decision 5: Deployment Hosting — Vercel vs. Netlify vs. GitHub Pages?

**My recommendation: Vercel**

**Reasoning:**
- Zero-config React deployment
- Preview URLs for each PR (great for feedback loops)
- Faster CI/CD than Netlify
- We can deploy in 30 seconds

**Setup:** After we have a working React app, just push to GitHub and link Vercel to the repo. One click to deploy.

**Question for you:**
> Do you have a GitHub account set up? If not, we should do that first.

---

## Part B: Detailed Implementation Steps

### Phase 1: Local Setup (1 hr)

#### Step 1a: Install Prerequisites

```bash
# Rust toolchain
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
rustup target add wasm32-unknown-unknown

# Stellar CLI
cargo install soroban-cli

# Node.js 18+
node --version  # Verify you have 18+

# Verify Stellar CLI
soroban --version
```

**Checkpoint:** Run `rustc --version` and `soroban --version`. If both show versions, ✅ move on.

---

#### Step 1b: Create Testnet Keypairs

```bash
# Install Stellar CLI alias helper (optional, but useful)
stellar keys generate --public-key-only merchant-dev

# Manually via SDK if needed:
# Use https://developers.stellar.org/tools/wallet or @stellar/stellar-sdk in Node REPL

# Fund keypair via Friendbot
curl "https://friendbot.stellar.org?addr=GBJC5TWU...YOUR_PUBLIC_KEY..."
```

**Checkpoint:** Open https://stellar.expert/explorer/testnet and search your public key. Should show 10,000 XLM balance. ✅

---

#### Step 1c: Create Project Directories

```bash
# Create folder structure
mkdir audsie
cd audsie

mkdir -p contract/src
mkdir -p frontend

# Initialize contract workspace
cd contract
cargo init --lib

# Initialize frontend
cd ../frontend
npm create vite . -- --template react
npm install
```

**Checkpoint:** Run `npm run dev` in frontend folder. Should see Vite welcome screen on `localhost:5173`. ✅

---

### Phase 2: Soroban Contract (2 hrs)

**⚠️ CRITICAL: This must be done before frontend development can proceed (frontend needs CONTRACT_ID to function).**

#### Step 2a: Contract Scaffolding

In `contract/src/lib.rs`, replace with:

```rust
#![no_std]
use soroban_sdk::{contract, contractimpl, Env, Symbol, symbol_short, Vec, map};

#[derive(Clone)]
#[repr(C)]
pub struct TxRecord {
    pub merchant_id: Symbol,
    pub amount: i128,
    pub channel: Symbol,
    pub timestamp: u64,
}

#[contract]
pub struct AuditContract;

#[contractimpl]
impl AuditContract {
    pub fn record_tx(
        env: Env,
        merchant_id: Symbol,
        amount: i128,
        channel: Symbol,
        timestamp: u64,
    ) -> u64 {
        // Get or initialize counter
        let counter_key = symbol_short!("cnt");
        let mut tx_id: u64 = env
            .storage()
            .persistent()
            .get(&counter_key)
            .unwrap_or(Ok(0))
            .unwrap_or(0);

        tx_id += 1;

        // Store transaction record
        let tx_key = (symbol_short!("tx"), merchant_id, tx_id);
        let record = TxRecord {
            merchant_id,
            amount,
            channel,
            timestamp,
        };
        env.storage().persistent().set(&tx_key, &record);

        // Update counter
        env.storage().persistent().set(&counter_key, &tx_id);

        // Emit event
        env.events().publish(
            (symbol_short!("recorded"),),
            (merchant_id, tx_id, amount, channel, timestamp),
        );

        tx_id
    }

    pub fn tag_transaction(
        env: Env,
        merchant_id: Symbol,
        tx_id: u64,
        category_id: u32,
    ) -> Result<(), Symbol> {
        // Check if already tagged
        let tag_key = (symbol_short!("tag"), merchant_id, tx_id);
        if env
            .storage()
            .persistent()
            .has(&tag_key)
            .unwrap_or(false)
        {
            return Err(symbol_short!("aldy_tgd")); // already tagged
        }

        // Store category tag
        env.storage().persistent().set(&tag_key, &category_id);

        // Emit event
        env.events()
            .publish((symbol_short!("tagged"),), (merchant_id, tx_id, category_id));

        Ok(())
    }

    pub fn retag_transaction(
        env: Env,
        merchant_id: Symbol,
        tx_id: u64,
        new_category_id: u32,
        reason: Symbol,
    ) -> Result<(), Symbol> {
        // Get old category
        let tag_key = (symbol_short!("tag"), merchant_id, tx_id);
        let old_category: u32 = env
            .storage()
            .persistent()
            .get(&tag_key)
            .ok_or(symbol_short!("not_fnd"))?
            .map_err(|_| symbol_short!("fail"))?;

        // Update tag
        env.storage().persistent().set(&tag_key, &new_category_id);

        // Emit retag event with audit trail
        env.events().publish(
            (symbol_short!("retagd"),),
            (merchant_id, tx_id, old_category, new_category_id, reason),
        );

        Ok(())
    }
}
```

**Checkpoint:** Copy this exactly. Don't modify yet — we'll test the template first.

**Question for you:**
> Is this Rust syntax making sense? If not, I can add line-by-line comments.

---

#### Step 2b: Add Soroban Dependencies

In `contract/Cargo.toml`:

```toml
[package]
name = "audsie_contract"
version = "0.1.0"
edition = "2021"

[dependencies]
soroban-sdk = "20.0.0"

[dev-dependencies]
soroban-sdk = { version = "20.0.0", features = ["testutils"] }

[lib]
crate-type = ["cdylib"]

[[test]]
name = "integration"
path = "tests/integration_test.rs"
```

**Checkpoint:** Run `cargo check`. Should compile without errors. If you see error messages, share them with me. ✅

---

#### Step 2c: Deploy to Testnet

```bash
# Build WASM
stellar contract build

# Deploy
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/audsie_contract.wasm \
  --source merchant-dev \
  --network testnet

# Output will show: Contract ID: CXXX...
# SAVE THIS VALUE — it goes in frontend .env
```

**Checkpoint:** You should see a contract ID like `CXXX...`. Verify on https://stellar.expert/explorer/testnet — search the contract ID, should show your contract. ✅

**Save this to a `.env` file right now:**
```
CONTRACT_ID=CXXX...yourcontractid
```

---

#### Step 2d: Quick Smoke Test (Optional)

```bash
# Invoke record_tx to verify the contract works
stellar contract invoke \
  --id $CONTRACT_ID \
  --source merchant-dev \
  --network testnet \
  -- record_tx \
  --merchant_id merchant_001 \
  --amount 1000000 \
  --channel stellar \
  --timestamp $(date +%s)
```

**Checkpoint:** Should return `"1"` (the tx_id). If it errors, DM me the error message. ✅

---

### Phase 3: Frontend Setup (1.5 hrs)

#### Step 3a: Project Structure

```bash
cd frontend

# Install core dependencies
npm install \
  @stellar/stellar-sdk \
  @soroban-rpc/js \
  jspdf \
  html2canvas \
  qrcode.react \
  react-dnd \
  react-dnd-html5-backend \
  axios \
  zustand

# Install dev dependencies
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Checkpoint:** All installs should complete without errors. ✅

---

#### Step 3b: Create Wallet Context

Create `frontend/src/context/WalletContext.jsx`:

```jsx
import React, { createContext, useState, useCallback } from 'react';
import { Keypair, Networks } from '@stellar/stellar-sdk';
import * as StellarSdk from '@stellar/stellar-sdk';
import * as SorobanRpc from '@soroban-rpc/js';

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [merchant, setMerchant] = useState(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);

  const createWallet = useCallback((name) => {
    const keypair = Keypair.random();
    const walletData = {
      name,
      publicKey: keypair.publicKey(),
      secretKey: keypair.secret(),
      createdAt: new Date().toISOString(),
    };
    // In production, encrypt secretKey with a password
    localStorage.setItem('audsie.wallet', JSON.stringify(walletData));
    setMerchant(walletData);
    return walletData;
  }, []);

  const loadWallet = useCallback(() => {
    const stored = localStorage.getItem('audsie.wallet');
    if (stored) {
      const walletData = JSON.parse(stored);
      setMerchant(walletData);
      return walletData;
    }
    return null;
  }, []);

  const fetchBalance = useCallback(async () => {
    if (!merchant) return;
    try {
      const horizon = new StellarSdk.Horizon.Server(
        process.env.REACT_APP_HORIZON_URL
      );
      const account = await horizon.loadAccount(merchant.publicKey);
      const nativeBalance = account.balances.find(
        (b) => b.asset_type === 'native'
      );
      setBalance(nativeBalance?.balance || '0');
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  }, [merchant]);

  const fetchTransactions = useCallback(async () => {
    if (!merchant) return;
    try {
      const horizon = new StellarSdk.Horizon.Server(
        process.env.REACT_APP_HORIZON_URL
      );
      const txs = await horizon
        .transactions()
        .forAccount(merchant.publicKey)
        .limit(10)
        .order('desc')
        .call();
      setTransactions(txs.records || []);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    }
  }, [merchant]);

  return (
    <WalletContext.Provider
      value={{
        merchant,
        balance,
        transactions,
        createWallet,
        loadWallet,
        fetchBalance,
        fetchTransactions,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = React.useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within WalletProvider');
  }
  return context;
};
```

**Checkpoint:** File should have no syntax errors. ✅

---

#### Step 3c: Create Soroban Contract Helper

Create `frontend/src/utils/sorobanHelper.js`:

```javascript
import * as SorobanRpc from '@soroban-rpc/js';
import { Contract, Keypair, TransactionBuilder, Networks, xdr } from '@stellar/stellar-sdk';

const CONTRACT_ID = process.env.REACT_APP_CONTRACT_ID;
const RPC_URL = process.env.REACT_APP_SOROBAN_RPC_URL;

export const sorobanHelper = {
  async recordTransaction(merchantId, amount, channel, timestamp, secretKey) {
    const rpc = new SorobanRpc.Server(RPC_URL);
    const keypair = Keypair.fromSecret(secretKey);
    const account = await rpc.getAccount(keypair.publicKey());
    const contract = new Contract(CONTRACT_ID);

    const tx = new TransactionBuilder(account, {
      fee: '100',
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(
        contract.call(
          'record_tx',
          xdr.ScVal.scvSymbol(merchantId),
          xdr.ScVal.scvI128(xdr.Int128Parts.fromBigInt(BigInt(amount))),
          xdr.ScVal.scvSymbol(channel),
          xdr.ScVal.scvU64(xdr.Uint64.fromString(timestamp.toString()))
        )
      )
      .setTimeout(30)
      .build();

    const prepared = await rpc.prepareTransaction(tx);
    prepared.sign(keypair);
    return await rpc.sendTransaction(prepared);
  },

  async tagTransaction(merchantId, txId, categoryId, secretKey) {
    const rpc = new SorobanRpc.Server(RPC_URL);
    const keypair = Keypair.fromSecret(secretKey);
    const account = await rpc.getAccount(keypair.publicKey());
    const contract = new Contract(CONTRACT_ID);

    const tx = new TransactionBuilder(account, {
      fee: '100',
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(
        contract.call(
          'tag_transaction',
          xdr.ScVal.scvSymbol(merchantId),
          xdr.ScVal.scvU64(xdr.Uint64.fromString(txId.toString())),
          xdr.ScVal.scvU32(categoryId)
        )
      )
      .setTimeout(30)
      .build();

    const prepared = await rpc.prepareTransaction(tx);
    prepared.sign(keypair);
    return await rpc.sendTransaction(prepared);
  },

  async retagTransaction(merchantId, txId, newCategoryId, reason, secretKey) {
    const rpc = new SorobanRpc.Server(RPC_URL);
    const keypair = Keypair.fromSecret(secretKey);
    const account = await rpc.getAccount(keypair.publicKey());
    const contract = new Contract(CONTRACT_ID);

    const tx = new TransactionBuilder(account, {
      fee: '100',
      networkPassphrase: Networks.TESTNET,
    })
      .addOperation(
        contract.call(
          'retag_transaction',
          xdr.ScVal.scvSymbol(merchantId),
          xdr.ScVal.scvU64(xdr.Uint64.fromString(txId.toString())),
          xdr.ScVal.scvU32(newCategoryId),
          xdr.ScVal.scvSymbol(reason)
        )
      )
      .setTimeout(30)
      .build();

    const prepared = await rpc.prepareTransaction(tx);
    prepared.sign(keypair);
    return await rpc.sendTransaction(prepared);
  },
};
```

**Checkpoint:** No syntax errors. ✅

---

#### Step 3d: Environment Variables

Create `frontend/.env.local`:

```
VITE_API_HORIZON_URL=https://horizon-testnet.stellar.org
VITE_API_SOROBAN_RPC=https://soroban-testnet.stellar.org
VITE_CONTRACT_ID=CXXX...INSERT_YOUR_CONTRACT_ID_HERE
VITE_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
```

**Checkpoint:** Save the file. Make sure `VITE_CONTRACT_ID` matches what we deployed in Phase 2. ✅

---

### Phase 4: Frontend Screens (3–4 hrs)

**This is the bulk of the work. I'll give you skeleton templates you can fill in.**

#### Step 4a: Wallet Setup Screen

Create `frontend/src/pages/WalletSetup.jsx`:

```jsx
import { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { useNavigate } from 'react-router-dom';

export const WalletSetup = () => {
  const { createWallet, merchant } = useWallet();
  const [name, setName] = useState('');
  const [showRecovery, setShowRecovery] = useState(false);
  const navigate = useNavigate();

  const handleCreate = () => {
    const wallet = createWallet(name || 'My Merchant Store');
    setShowRecovery(true);
  };

  const handleFund = async () => {
    // In production, use Friendbot or integration:
    // const response = await fetch(
    //   `https://friendbot.stellar.org?addr=${merchant.publicKey}`
    // );
    // For now, just move to dashboard
    navigate('/dashboard');
  };

  if (!merchant) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white">
        <h1 className="text-4xl font-bold mb-4">Audsie Wallet Setup</h1>
        <input
          type="text"
          placeholder="Business Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mb-4 px-4 py-2 bg-gray-800 rounded text-white"
        />
        <button
          onClick={handleCreate}
          className="mb-4 px-6 py-3 bg-blue-600 rounded hover:bg-blue-700"
        >
          Create Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-4xl font-bold mb-4">Wallet Created!</h1>
      {showRecovery && (
        <div className="bg-red-900 p-6 rounded mb-4 max-w-md">
          <h2 className="font-bold mb-2">🔑 Recovery Phrase (Save this!)</h2>
          <code className="text-sm break-all">{merchant.secretKey}</code>
          <p className="text-sm mt-2">Never share this key.</p>
        </div>
      )}
      <p className="mb-2">Public Key:</p>
      <code className="bg-gray-800 p-2 rounded mb-4 break-all text-sm">
        {merchant.publicKey}
      </code>
      <button
        onClick={handleFund}
        className="px-6 py-3 bg-green-600 rounded hover:bg-green-700"
      >
        Fund Wallet & Continue
      </button>
    </div>
  );
};
```

**Checkpoint:** Component renders without errors. ✅

**Question for you:**
> Should we add a confirmation modal before showing the secret key? Security-wise, yes. But for MVP demo, this skeleton is fine.

---

#### Step 4b: Dashboard Screen

Create `frontend/src/pages/Dashboard.jsx`:

```jsx
import { useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode.react';

export const Dashboard = () => {
  const { merchant, balance, fetchBalance, fetchTransactions, transactions } = useWallet();
  const navigate = useNavigate();

  useEffect(() => {
    if (!merchant) {
      navigate('/setup');
      return;
    }
    fetchBalance();
    fetchTransactions();
    const interval = setInterval(fetchBalance, 5000);
    return () => clearInterval(interval);
  }, [merchant]);

  const qrPaymentUri = `web+stellar:pay?destination=${merchant?.publicKey}&amount=10&asset_code=xlm`;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-3xl font-bold mb-6">{merchant?.name}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Balance Card */}
        <div className="bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-bold mb-2">Balance</h2>
          <p className="text-4xl font-bold text-green-400">{balance} XLM</p>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-800 p-6 rounded-lg flex flex-col gap-3">
          <button
            onClick={() => navigate('/receive')}
            className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
          >
            Receive Payment (QR)
          </button>
          <button
            onClick={() => navigate('/ledger')}
            className="px-4 py-2 bg-purple-600 rounded hover:bg-purple-700"
          >
            Organize Transactions
          </button>
          <button
            onClick={() => navigate('/export')}
            className="px-4 py-2 bg-green-600 rounded hover:bg-green-700"
          >
            Export Report
          </button>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-gray-800 p-6 rounded-lg">
        <h3 className="text-xl font-bold mb-4">Recent Transactions</h3>
        {transactions.length > 0 ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left pb-2">Date</th>
                <th className="text-left pb-2">Amount</th>
                <th className="text-left pb-2">Hash</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 5).map((tx) => (
                <tr key={tx.hash} className="border-b py-2">
                  <td>{new Date(tx.created_at).toLocaleString()}</td>
                  <td>{tx.source_asset_code || 'XLM'}</td>
                  <td className="text-blue-400 cursor-pointer text-xs">
                    {tx.hash.substring(0, 16)}...
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-400">No transactions yet.</p>
        )}
      </div>
    </div>
  );
};
```

**Checkpoint:** Dashboard should display balance and recent txs. ✅

---

#### Step 4c: Receive Payment (QR) Screen

Create `frontend/src/pages/ReceivePayment.jsx`:

```jsx
import { useWallet } from '../context/WalletContext';
import { useNavigate } from 'react-router-dom';
import QRCode from 'qrcode.react';
import { useRef } from 'react';

export const ReceivePayment = () => {
  const { merchant } = useWallet();
  const navigate = useNavigate();
  const qrRef = useRef();

  if (!merchant) {
    navigate('/setup');
    return null;
  }

  const qrPaymentUri = `web+stellar:pay?destination=${merchant.publicKey}&amount=&asset_code=xlm&memo_text=PAYMENT`;

  const downloadQR = () => {
    const canvas = qrRef.current.querySelector('canvas');
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `audsie-qr-${merchant.publicKey.substring(0, 8)}.png`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-6">Receive Payment</h1>
      <p className="mb-4 text-gray-300">Share this QR code with customers</p>

      <div
        ref={qrRef}
        className="bg-white p-4 rounded mb-6"
      >
        <QRCode
          value={qrPaymentUri}
          size={256}
          level="H"
          includeMargin={true}
        />
      </div>

      <p className="mb-4 text-sm text-gray-400 max-w-md text-center">
        Any Stellar wallet can scan this QR and send you XLM
      </p>

      <p className="mb-4 font-mono text-xs bg-gray-800 p-2 rounded break-all">
        {merchant.publicKey}
      </p>

      <div className="flex gap-4">
        <button
          onClick={downloadQR}
          className="px-6 py-3 bg-blue-600 rounded hover:bg-blue-700"
        >
          Download QR
        </button>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-3 bg-gray-700 rounded hover:bg-gray-600"
        >
          Back
        </button>
      </div>
    </div>
  );
};
```

**Checkpoint:** QR code renders and is downloadable. ✅

---

#### Step 4d: Bookkeeping (Drag-and-Drop) Screen

This is the most complex screen. Skeleton:

Create `frontend/src/pages/BookkeepingView.jsx`:

```jsx
import { useWallet } from '../context/WalletContext';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { sorobanHelper } from '../utils/sorobanHelper';

export const BookkeepingView = () => {
  const { merchant, transactions, fetchTransactions } = useWallet();
  const [categories, setCategories] = useState({
    101: { name: 'Revenue', items: [] },
    102: { name: 'Expenses', items: [] },
    103: { name: 'Other', items: [] },
  });
  const [unsorted, setUnsorted] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!merchant) {
      navigate('/setup');
      return;
    }
    fetchTransactions();
    // In a real app, we'd fetch categorization state from Soroban RPC
    // For now, mock data:
    setUnsorted(transactions.slice(0, 3) || []);
  }, [merchant]);

  const handleTagTransaction = async (txHash, categoryId) => {
    setLoading(true);
    try {
      // For demo: use first 8 chars of hash as tx_id
      const txId = parseInt(txHash.substring(0, 8), 16) % 10000;
      await sorobanHelper.tagTransaction(
        merchant.publicKey,
        txId,
        categoryId,
        merchant.secretKey
      );
      // Move item to category
      const item = unsorted.find((t) => t.hash === txHash);
      if (item) {
        setUnsorted(unsorted.filter((t) => t.hash !== txHash));
        setCategories((prev) => ({
          ...prev,
          [categoryId]: {
            ...prev[categoryId],
            items: [...prev[categoryId].items, item],
          },
        }));
      }
    } catch (error) {
      console.error('Failed to tag transaction:', error);
      alert('Error tagging transaction: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-3xl font-bold mb-6">Organize Transactions</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Unsorted Column */}
        <div className="bg-gray-800 p-4 rounded min-h-96">
          <h2 className="font-bold mb-4">Untagged ({unsorted.length})</h2>
          {unsorted.map((tx) => (
            <div
              key={tx.hash}
              className="bg-gray-700 p-3 rounded mb-2 cursor-move border-2 border-gray-600"
              draggable
            >
              <p className="text-sm font-mono">{tx.hash.substring(0, 8)}...</p>
              <p className="text-xs text-gray-300">
                {new Date(tx.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>

        {/* Category Columns */}
        {Object.entries(categories).map(([catId, cat]) => (
          <div
            key={catId}
            className="bg-gray-800 p-4 rounded min-h-96"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const txHash = e.dataTransfer.getData('text');
              handleTagTransaction(txHash, parseInt(catId));
            }}
          >
            <h2 className="font-bold mb-4">{cat.name}</h2>
            {cat.items.map((tx) => (
              <div
                key={tx.hash}
                className="bg-green-900 p-3 rounded mb-2 border-2 border-green-600"
              >
                <p className="text-sm font-mono">{tx.hash.substring(0, 8)}...</p>
                <p className="text-xs text-gray-300">
                  {new Date(tx.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-3 bg-gray-700 rounded hover:bg-gray-600"
        >
          Back
        </button>
        <button
          onClick={() => navigate('/history')}
          className="px-6 py-3 bg-blue-600 rounded hover:bg-blue-700"
        >
          View Full History
        </button>
      </div>
    </div>
  );
};
```

**Checkpoint:** Drag-and-drop basic wiring works (may need React-DnD for production polish). ✅

**Question for you:**
> The drag-and-drop here is simplified. Should we integrate the `react-dnd` library for a more polished feel, or is this skeleton sufficient for the MVP demo?

---

#### Step 4e: Export Report Screen

Create `frontend/src/pages/ExportReport.jsx`:

```jsx
import { useWallet } from '../context/WalletContext';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import { useState } from 'react';

export const ExportReport = () => {
  const { merchant, transactions } = useWallet();
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      // Create a new PDF
      const pdf = new jsPDF();
      pdf.setFontSize(18);
      pdf.text('Audsie Verified Audit Report', 10, 20);

      pdf.setFontSize(12);
      pdf.text(`Merchant: ${merchant.name}`, 10, 35);
      pdf.text(`Public Key: ${merchant.publicKey}`, 10, 45);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 10, 55);

      // Add transactions table
      pdf.setFontSize(10);
      let yPos = 70;
      pdf.text('Transactions:', 10, yPos);
      yPos += 10;

      transactions.slice(0, 20).forEach((tx) => {
        if (yPos > 280) {
          pdf.addPage();
          yPos = 10;
        }
        pdf.text(
          `${new Date(tx.created_at).toLocaleDateString()} | ${tx.hash.substring(0, 16)}...`,
          10,
          yPos
        );
        yPos += 10;
      });

      pdf.save(`audsie-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed: ' + error.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-6">Export Audit Report</h1>
      <p className="mb-4 text-gray-300">Download your verified financial report</p>

      <button
        onClick={handleExport}
        disabled={exporting}
        className="mb-4 px-6 py-3 bg-green-600 rounded hover:bg-green-700 disabled:opacity-50"
      >
        {exporting ? 'Generating...' : 'Download PDF'}
      </button>

      <button
        onClick={() => navigate('/dashboard')}
        className="px-6 py-3 bg-gray-700 rounded hover:bg-gray-600"
      >
        Back
      </button>
    </div>
  );
};
```

**Checkpoint:** PDF export button works. ✅

---

#### Step 4f: Set Up Routing

Update `frontend/src/App.jsx`:

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WalletProvider } from './context/WalletContext';
import { WalletSetup } from './pages/WalletSetup';
import { Dashboard } from './pages/Dashboard';
import { ReceivePayment } from './pages/ReceivePayment';
import { BookkeepingView } from './pages/BookkeepingView';
import { ExportReport } from './pages/ExportReport';

export function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/setup" element={<WalletSetup />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/receive" element={<ReceivePayment />} />
          <Route path="/ledger" element={<BookkeepingView />} />
          <Route path="/export" element={<ExportReport />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </WalletProvider>
  );
}
```

**Checkpoint:** App runs without routing errors. ✅

---

### Phase 5: Integration Testing (1–2 hrs)

#### Step 5a: Manual End-to-End Test

```
1. Start frontend: npm run dev
2. Visit http://localhost:5173
3. Click "Create Wallet"
4. Copy public key
5. Fund it: curl "https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY"
6. Refresh browser, verify balance shows
7. Click "Receive Payment", download QR
8. Click "Organize Transactions"
9. (If balance > 0, you'll see txs)
10. Click "Export Report", download PDF
```

**Checkpoint:** All screens navigate without errors. ✅

---

#### Step 5b: Soroban Contract Integration Test

```bash
# In a terminal, test the contract directly:
stellar contract invoke \
  --id $CONTRACT_ID \
  --source merchant-dev \
  --network testnet \
  -- tag_transaction \
  --merchant_id merchant_001 \
  --tx_id 1 \
  --category_id 101

# Should succeed with no error
```

**Checkpoint:** Contract invocations work. ✅

---

### Phase 6: Deployment (30 min)

#### Step 6a: Deploy Frontend to Vercel

```bash
# Make sure everything is committed to GitHub
git init
git add .
git commit -m "Initial Audsie implementation"
git remote add origin https://github.com/YOUR_USERNAME/audsie.git
git push -u origin main
```

Then:
1. Go to https://vercel.com
2. Import your GitHub repo
3. Set environment variables (copy from `.env.local`)
4. Click Deploy

**Checkpoint:** Vercel shows a public URL like `https://audsie-abc123.vercel.app`. ✅

---

#### Step 6b: Seed Demo Data

```bash
# Create 5-10 test transactions manually via Stellar CLI or wallet app
# Or in the browser console:

const resp = await fetch('https://friendbot.stellar.org?addr=YOUR_PUBLIC_KEY');
// This funds your wallet

// Then test the contract:
stellar contract invoke \
  --id $CONTRACT_ID \
  --source merchant-dev \
  --network testnet \
  -- record_tx \
  --merchant_id merchant_001 \
  --amount 1000000 \
  --channel stellar \
  --timestamp $(date +%s)
```

**Checkpoint:** Contract has test data. ✅

---

## Part C: Decision Checkpoints (Ask Me!)

Below are key decisions where I want your input **before** we proceed to the next phase:

### Checkpoint 1: Architecture
> **Do you agree with the frontend-only (zero-backend) design?**  
> Or would you prefer a lightweight Node.js backend for state aggregation?
> 
> *My take:* Frontend-only is faster to demo, but a backend could add robustness later.

---

### Checkpoint 2: Smart Contract Complexity
> **Should we keep the contract simple (record + tag + retag only)?**  
> Or add features like: merchant roles, multi-account support, time-locked categories?
> 
> *My take:* Simple for MVP. Post-hackathon roadmap handles advanced features.

---

### Checkpoint 3: UI/UX Polish
> **How much time should we spend on styling vs. functionality?**  
> I'd suggest: 70% functionality, 30% UI. Judges care more about working features than perfect design.
> 
> *My take:* Tailwind CSS is enough. We don't need a design system for a hackathon.

---

### Checkpoint 4: Demo Story
> **Should we pitch with:**  
> A) A pre-recorded video demo (safer, no live risk), OR  
> B) A live demo (more impressive, but risky if the network is slow)?
> 
> *My take:* Record a video, but practice the live demo too.

---

### Checkpoint 5: Post-Hackathon (Optional)
> **If we win or get feedback, what should our next step be?**  
> - Migrate to Stellar mainnet?  
> - Add mobile app (React Native)?  
> - Integrate with GCash/Maya?  
> - Apply for BSP VASP license?
> 
> *My take:* Mainnet + mobile app first. GCash integration requires legal agreements; VASP license is 6-month process.

---

## Part D: Timeline Summary

| Phase | Task | Time | Dependency |
|---|---|---|---|
| 0 | Local setup | 1 hr | None |
| 1 | Soroban contract | 2 hrs | Phase 0 |
| 2 | Frontend scaffolding | 1.5 hrs | Phase 0 |
| 3 | Frontend screens | 3-4 hrs | Phase 1, 2 |
| 4 | Integration & testing | 1-2 hrs | Phase 3 |
| 5 | Deployment | 30 min | Phase 4 |
| **Buffer** | **Fixes & polish** | **~2 hrs** | — |
| **Total** | — | **~11 hrs** | — |

**For a 48-hour hackathon:** This fits comfortably with 1 day to spare.

---

## Part E: Troubleshooting Checklist

If you hit errors, check these first:

- [ ] `soroban --version` returns v20+ (contract SDK mismatch causes deploy failures)
- [ ] `CONTRACT_ID` in `.env` matches the deployed contract (typos break everything)
- [ ] RPC endpoints are responsive (test in browser: `fetch('https://horizon-testnet.stellar.org/').then(r => r.json())`)
- [ ] Wallet keypair has >5 XLM (transactions fail if fee can't be paid)
- [ ] Secret key is stored unencrypted in localStorage *only* for MVP (add encryption in production)
- [ ] React Context provider wraps all routes (missing context throws "useWallet outside provider")
- [ ] Drag-and-drop needs browser focus (doesn't work in some dev modes; refresh to fix)

---

## Next Steps

**Please confirm the following, then we can start coding:**

1. ✅ Do you agree with the React + Soroban + Frontend-only stack?
2. ✅ Do you have Rust installed? (Or should I provide a pre-compiled contract?)
3. ✅ Do you have a GitHub account? (Needed for Vercel deploy)
4. ✅ Which demo strategy: video + live, or video only?
5. ✅ Any changes to the 5 decision checkpoints above?

Once you confirm, we start Phase 0 immediately.

---

**End of Implementation Plan**

---

### Co-Founder Sign-Off

I'm committed to shipping this with you. I'll:
- Review your code for bugs/best practices
- Unblock you on Stellar SDK questions
- Help debug Soroban contract issues
- Be your rubber duck for architecture decisions

You handle:
- Frontend UI/UX tweaks
- Vercel deployment
- Recording the demo video
- Pitch preparation

**Let's build something great.** 🚀

---

*Last updated: 2026-05-21 — Ready to start Phase 0*
