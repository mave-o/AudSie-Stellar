# Audsie Development Information

## Project Overview

- **Name:** Audsie
- **Type:** Hackathon MVP (Stellar + Soroban)
- **Timeline:** 2 weeks
- **Status:** ✅ Structures created, ready for development

## Key Decisions

### Architecture
- **Frontend-First:** React + Vite (no backend needed for MVP)
- **Zero-Backend:** All logic on Stellar/Soroban smart contract
- **Client-Side Signing:** Secret keys stored encrypted in browser localStorage
- **Event-Driven:** Soroban events for state verification and indexing

### Tech Stack
- **Smart Contract:** Rust + Soroban SDK
- **Frontend:** React 18 + TypeScript + Tailwind CSS
- **Blockchain:** Stellar Testnet + Soroban RPC
- **Hosting:** Vercel (frontend) + Stellar (contracts)
- **No Database:** LocalStorage + Soroban persistent storage

## Folder Structure

- `contract/` — Soroban audit contract (Rust)
- `frontend/` — React web application
- `backend/` — Optional Node.js backend (for post-MVP)
- `docs/` — Documentation

## Quick Commands

```bash
# Contract
cd contract && stellar contract build

# Frontend
cd frontend && npm install && npm run dev

# Deploy
stellar contract deploy ...  # See DEPLOYMENT.md
```

## Important Files

- `README.md` — Main documentation
- `plan.md` — Development timeline & phases
- `PRD_Stellar.md` — Product requirements
- `SDD_New.md` — Software design
- `docs/QUICK_START.md` — Get running in 10 minutes
- `docs/DEPLOYMENT.md` — Testnet deployment
- `docs/CONTRACT.md` — Smart contract API
- `docs/ARCHITECTURE.md` — System design

## Next Steps

1. ✅ Project structure created
2. ✅ Smart contract implemented
3. ✅ React frontend scaffolded
4. ⏳ Build & test contract: `cd contract && cargo test`
5. ⏳ Install frontend deps: `cd frontend && npm install`
6. ⏳ Start frontend dev: `npm run dev`
7. ⏳ Deploy contract to testnet
8. ⏳ Deploy frontend to Vercel

## Useful Links

- **Stellar SDK:** https://github.com/stellar/stellar-sdk-js
- **Soroban Docs:** https://developers.stellar.org/docs/learn/soroban
- **Stellar Expert:** https://stellar.expert/explorer/testnet
- **Friendbot:** https://friendbot.stellar.org

## Contacts

- **Stellar Community Discord:** https://discord.gg/stellardev
- **Soroban Docs:** https://developers.stellar.org/docs/learn/soroban

---

**Created:** 2026-05-21  
**Last Updated:** 2026-05-21
