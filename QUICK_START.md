# Audsie MVP - Quick Start Guide
## Get Coding in 15 Minutes

**Target**: Phase 0 completion + Phase 1 start  
**Time Budget**: 15 min setup + 4 hours smart contract  

---

## Pre-Check (Verify You Have These)

```bash
# Check versions
node --version     # 18+
npm --version      # 9+
rustc --version    # 1.70+
cargo --version
soroban --version  # 20.x+

# If any missing: install from rustup.rs, nodejs.org, stellar docs
```

---

## Phase 0: Setup (15 minutes)

### Step 1: Create Project Structure (2 min)

```bash
# Navigate to your project folder
cd c:\Users\Kiel\Desktop\AudSie_ver0_pG

# Create subdirectories
mkdir -p contract/src
mkdir -p frontend
mkdir -p backend
mkdir -p docs

# Verify structure
ls -la
```

**Expected Output**:
```
frontend/
contract/
backend/
docs/
IMPLEMENTATION_ROADMAP.md
DEVELOPMENT_STATUS.md
TECHNICAL_SPECS.md
...
```

---

### Step 2: Initialize Cargo Project for Contract (2 min)

```bash
cd contract

# Create Cargo.toml
cat > Cargo.toml << 'EOF'
[package]
name = "audsie-contract"
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"]

[dependencies]
soroban-sdk = { version = "=20.5.0", features = ["contract"] }

[profile.release]
opt-level = "z"
lto = true
codegen-units = 1
EOF

# Create src/lib.rs (empty for now, we'll implement next)
cat > src/lib.rs << 'EOF'
// Audsie Soroban Contract
// Will implement in Phase 1
use soroban_sdk::contract;

#[contract]
pub struct AuditLedger;
EOF

# Verify
cargo check 2>&1 | head -20
```

**Expected**: No errors (may have warnings about unused code)

---

### Step 3: Generate & Fund Stellar Testnet Accounts (8 min)

```bash
# Generate keypair for test merchant
soroban keys generate --name merchant-dev

# Display the public key
soroban keys address merchant-dev

# Fund via Friendbot
# Copy the public key from above, then:
curl "https://friendbot.stellar.org?addr=PASTE_YOUR_PUBLIC_KEY_HERE"

# Verify funding (wait ~5 seconds, then run)
curl https://horizon-testnet.stellar.org/accounts/PASTE_YOUR_PUBLIC_KEY_HERE | grep balance

# Expected: { "balance": "10000.0000000", "asset_type": "native", ... }
```

**Save this info:**
```
TEST_MERCHANT_PUBLIC=GXXXXXXXXXXXX  # copy from above
TEST_MERCHANT_SECRET=SBXXXXXXXXXXXX # from soroban keys list
```

---

### Step 4: Create .env File (2 min)

```bash
cd ..  # Back to project root

cat > .env << 'EOF'
# Stellar Testnet
STELLAR_NETWORK=testnet
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
NETWORK_PASSPHRASE=Test SDF Network ; September 2015

# Test Merchant Keypair (from Step 3)
TEST_MERCHANT_SECRET=SBXXXXXXXXXXX
TEST_MERCHANT_PUBLIC=GXXXXXXXXXXX

# Exchange rate
XLM_TO_PHP=50

# Frontend config
VITE_SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
VITE_HORIZON_URL=https://horizon-testnet.stellar.org
EOF

cat .env  # Verify content
```

---

### Step 5: Initialize Git (1 min)

```bash
git init
git config user.name "Audsie Dev"
git config user.email "dev@audsie.local"
echo "node_modules/" > .gitignore
echo ".env" >> .gitignore
echo "target/" >> .gitignore
echo "dist/" >> .gitignore
echo ".DS_Store" >> .gitignore
git add .
git commit -m "Initial: project structure + environment setup"
git log --oneline  # Verify
```

---

## Phase 0 Checkpoint ✅

**Verify**:
- [ ] `contract/Cargo.toml` exists
- [ ] `contract/src/lib.rs` exists
- [ ] Stellar account funded (10,000 XLM)
- [ ] `.env` file has TEST_MERCHANT_SECRET and PUBLIC
- [ ] Git repo initialized

**Time Spent**: ~15 minutes  
**Next Step**: Begin Phase 1 (Smart Contract)

---

## Phase 1 Start: Smart Contract Development (4 hours)

### Overview
**Objective**: Build `contract/src/lib.rs` with full audit logic  
**Deliverable**: Contract compiled, deployed to testnet, 5 tests passing  
**Time Budget**: 4 hours

### Breaking it Down (4 hours total)
1. **Contract structure + data types** (1 hour)
   - MerchantProfile, Transaction, CategoryAssignment, etc.
   - Function signatures
   
2. **Core logic implementation** (1 hour)
   - record_transaction, tag_transaction, retag_transaction
   - Event emission
   
3. **Tests + debugging** (1 hour)
   - Write 5 test cases
   - Fix compilation errors
   
4. **Build + deploy** (1 hour)
   - Compile to WASM
   - Deploy to testnet
   - Verify with CLI

---

## File: contract/src/lib.rs Template

Below is the starting template. You'll fill in the logic.

```rust
// COPY THIS INTO contract/src/lib.rs

use soroban_sdk::{contract, contractimpl, contracttype, Env, Symbol, Bytes, Map, Vec};

// ============================================================================
// DATA TYPES
// ============================================================================

#[contracttype]
pub struct MerchantProfile {
    pub merchant_id: Bytes,
    pub total_transactions: u64,
}

#[contracttype]
pub struct Transaction {
    pub tx_id: u64,
    pub merchant_id: Bytes,
    pub amount_stroops: i128,
    pub channel: Symbol,
    pub timestamp_s: u64,
}

#[contracttype]
pub struct CategoryAssignment {
    pub tx_id: u64,
    pub category_id: u32,
}

// ============================================================================
// SMART CONTRACT
// ============================================================================

#[contract]
pub struct AuditLedger;

#[contractimpl]
impl AuditLedger {
    /// Initialize merchant profile
    pub fn initialize_merchant(env: Env, merchant_id: Bytes) -> Result<(), Symbol> {
        // TODO: Implement
        Ok(())
    }

    /// Record a transaction
    pub fn record_transaction(
        env: Env,
        merchant_id: Bytes,
        amount_stroops: i128,
        channel: Symbol,
        timestamp_s: u64,
    ) -> Result<u64, Symbol> {
        // TODO: Implement
        Ok(1)
    }

    /// Tag a transaction with category (immutable)
    pub fn tag_transaction(
        env: Env,
        merchant_id: Bytes,
        tx_id: u64,
        category_id: u32,
    ) -> Result<(), Symbol> {
        // TODO: Implement
        Ok(())
    }

    /// Change category with audit trail
    pub fn retag_transaction(
        env: Env,
        merchant_id: Bytes,
        tx_id: u64,
        new_category_id: u32,
        reason: Symbol,
    ) -> Result<(), Symbol> {
        // TODO: Implement
        Ok(())
    }

    /// Get transaction
    pub fn get_transaction(
        env: Env,
        merchant_id: Bytes,
        tx_id: u64,
    ) -> Result<Transaction, Symbol> {
        // TODO: Implement
        Err(Symbol::new(&env, "not_implemented"))
    }

    /// Get category for transaction
    pub fn get_category(
        env: Env,
        merchant_id: Bytes,
        tx_id: u64,
    ) -> Result<u32, Symbol> {
        // TODO: Implement
        Err(Symbol::new(&env, "not_implemented"))
    }
}

// ============================================================================
// TESTS
// ============================================================================

#[cfg(test)]
mod tests {
    use super::*;
    use soroban_sdk::Env;

    #[test]
    fn test_initialize_merchant() {
        let env = Env::default();
        let merchant_id = Bytes::from_slice(&env, &[1, 2, 3]);
        
        // TODO: Test initialization
    }

    #[test]
    fn test_record_transaction() {
        let env = Env::default();
        
        // TODO: Test recording
    }

    #[test]
    fn test_tag_transaction() {
        let env = Env::default();
        
        // TODO: Test tagging
    }

    #[test]
    fn test_retag_transaction() {
        let env = Env::default();
        
        // TODO: Test retagging
    }

    #[test]
    fn test_prevent_double_tagging() {
        let env = Env::default();
        
        // TODO: Ensure double-tag fails
    }
}
```

---

## Commands to Execute Now

```bash
# Compile contract (checks for syntax errors)
cd contract
cargo check

# Run tests (should show compilation warnings but tests framework loads)
cargo test --lib

# Build to WASM
cargo build --release --target wasm32-unknown-unknown
# Output file: target/wasm32-unknown-unknown/release/audsie_contract.wasm

# You'll use this WASM file to deploy in a moment
ls -lh target/wasm32-unknown-unknown/release/audsie_contract.wasm
```

---

## Deployment Preview (Will Execute After Contract is Done)

Once contract compiles and tests pass, you'll run:

```bash
# Deploy to testnet
soroban contract deploy \
  --wasm-path target/wasm32-unknown-unknown/release/audsie_contract.wasm \
  --source merchant-dev \
  --network testnet

# Output: CONTRACT_ID (save this!)
# Example: CONTRACT_ID=CDXYZ...

# Invoke a function to verify
soroban contract invoke \
  --id $CONTRACT_ID \
  --network testnet \
  --source merchant-dev \
  -- \
  initialize_merchant \
  --merchant_id $(echo -n "GTEST" | base64)
```

---

## What's Next After Phase 0

1. **Phase 1 (You are here)**: Implement contract (4 hours)
   - Fill in all function bodies
   - Write tests
   - Deploy

2. **Phase 2**: React app scaffolding (2 hours, parallel)
   - `npm create vite frontend -- --template react`
   - Install deps
   - Basic folder structure

3. **Phase 3**: Frontend features (3 hours)
   - Build 4 must-have screens
   - Hook up to contract

4. **Phase 4-6**: Integration, deploy, demo prep

---

## Success Checklist

After Phase 0 + beginning Phase 1, you should have:

- [ ] Project folder structure created
- [ ] Stellar account funded (10,000 XLM)
- [ ] `.env` file with keypairs
- [ ] Git repo initialized
- [ ] `contract/Cargo.toml` and `contract/src/lib.rs` ready
- [ ] `cargo check` runs without errors
- [ ] Ready to implement contract functions

---

## Key References

- **Soroban Docs**: https://developers.stellar.org/build/smart-contracts
- **Stellar SDK Rust**: https://docs.rs/soroban-sdk/
- **Horizon API**: https://developers.stellar.org/api/introduction/
- **Friendly Testnet Funder**: https://friendbot.stellar.org

---

## Troubleshooting

**Problem**: `soroban: command not found`  
**Solution**: `cargo install soroban-cli`

**Problem**: `rustc: command not found`  
**Solution**: `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`

**Problem**: Stellar account not funded  
**Solution**: 
1. Get your public key: `soroban keys address merchant-dev`
2. Visit https://friendbot.stellar.org?addr=YOUR_KEY
3. Wait 5 seconds, check: `curl https://horizon-testnet.stellar.org/accounts/YOUR_KEY`

**Problem**: `cargo build` fails with WASM target  
**Solution**: `rustup target add wasm32-unknown-unknown`

---

## Timing Estimate

```
Phase 0 Setup:     15 minutes ✅ YOU ARE HERE
Phase 1 Contract:  4 hours    ⏳ NEXT
Phase 2 Frontend:  2 hours    (parallel with Phase 1)
Phase 3 Features:  3 hours
Phase 4 Testing:   3 hours
Phase 5 Deploy:    1.5 hours
Phase 6 Demo:      2 hours
---
TOTAL:             ~17 hours
```

---

**Status**: Ready for Phase 1  
**Command to Start**: `cd contract && cargo check`  
**Checkpoint**: Contract compiles and deploys successfully to testnet

Good luck! 🚀
