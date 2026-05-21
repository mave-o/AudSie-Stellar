# Quick Start Guide

Get Audsie running in 10 minutes!

---

## 1️⃣ Prerequisites (2 minutes)

Check you have everything:

```bash
# Node.js 18+
node --version

# Rust 1.70+
rustc --version

# Cargo (comes with Rust)
cargo --version

# Soroban CLI
cargo install soroban-cli
soroban --version
```

If any are missing, install them first (see [README.md](../README.md#prerequisites)).

---

## 2️⃣ Clone & Setup (3 minutes)

```bash
# Clone the repo
git clone https://github.com/yourname/audsie.git
cd audsie

# Create testnet keypairs
stellar keys generate --name backend-dev
stellar keys generate --name merchant-test

# Fund testnet accounts via Friendbot
BACKEND_KEY=$(stellar keys show backend-dev --publicKey)
MERCHANT_KEY=$(stellar keys show merchant-test --publicKey)

curl "https://friendbot.stellar.org?addr=$BACKEND_KEY"
curl "https://friendbot.stellar.org?addr=$MERCHANT_KEY"

# Verify funding (should show 10,000 XLM balance)
curl https://horizon-testnet.stellar.org/accounts/$BACKEND_KEY | grep balance
```

---

## 3️⃣ Deploy Smart Contract (2 minutes)

```bash
cd contract

# Build WASM binary
stellar contract build

# Deploy to testnet
CONTRACT_ID=$(stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/audsie_audit.wasm \
  --source backend-dev \
  --network testnet | grep "Successfully" | awk '{print $4}')

echo "CONTRACT_ID=$CONTRACT_ID"
# Save this for next step!
```

---

## 4️⃣ Start Frontend (3 minutes)

```bash
cd ../frontend

# Copy environment file
cp .env.local.example .env.local

# Edit .env.local and paste your CONTRACT_ID
# VITE_CONTRACT_ID=CXXX...

# Install dependencies
npm install

# Start dev server
npm run dev

# Open http://localhost:5173 in your browser
```

---

## 5️⃣ Test the App (5 minutes)

1. **Signup:** Enter merchant name (e.g., "Test Store")
2. **Create Wallet:** Click "Generate Keypair" → "Fund My Account"
3. **Check Balance:** Should show "₱2,500" (50 XLM)
4. **Generate QR:** Click "Receive Payment" → See QR code
5. **Export Report:** Click "Export" → Download PDF

---

## 6️⃣ Test with Real Payment (Optional)

If you have Freighter or another Stellar wallet installed:

1. Open Freighter browser extension
2. Switch to Testnet
3. Fund your Freighter account via Friendbot
4. Go to merchant QR code page (get public key from app)
5. Click "Send Payment" in Freighter, paste merchant's public key
6. Send 1–10 XLM
7. Check "History" tab in Audsie app — transaction should appear! 🎉

---

## 🐛 Troubleshooting

| Problem | Solution |
|---|---|
| `soroban not found` | Run: `cargo install soroban-cli` |
| `stellar keys show` fails | Run: `stellar keys generate --name xxx` first |
| Friendbot says "too many requests" | Wait 30 seconds, try again |
| Contract deploy fails | Check you're using correct source key: `stellar keys show backend-dev` |
| Frontend won't start | Run `npm install` again; clear node_modules if issues persist |
| QR code doesn't load | Check browser console (F12); verify VITE_CONTRACT_ID in .env.local |

---

## 📚 Next Steps

- Read [README.md](../README.md) for full documentation
- See [docs/DEPLOYMENT.md](./DEPLOYMENT.md) for testnet/mainnet deployment
- Check [docs/CONTRACT.md](./CONTRACT.md) for smart contract API
- Review [plan.md](../plan.md) for development roadmap

---

## 🚀 Deploy to Production (Optional)

When you're ready to go live on testnet:

```bash
# Build frontend
npm run build

# Deploy to Vercel
npm i -g vercel
cd frontend
vercel --prod
```

See [docs/DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

---

## 💬 Need Help?

- **Discord:** [Audsie Community](https://discord.gg/audsie)
- **GitHub Issues:** https://github.com/yourname/audsie/issues
- **Email:** team@audsie.ph

---

**Happy coding! 🎉**
