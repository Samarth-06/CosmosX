# CosmosX Roadmap

Status as of the Education-first re-architecture (2026-07-25).

---

## ✅ Done (current product direction)

### Product direction
- [x] CosmosX is now an **education platform built on Stellar** (not a marketplace)
- [x] Single, clear user journey: **Learn → Testnet → Mainnet Achievement NFT → Trade externally**
- [x] Mainnet `/marketplace` route replaced with a read-only **Marketplace Hub** that links out to external Stellar NFT marketplaces
- [x] Achievement NFT remains the on-chain Mainnet credential
- [x] Marketplace contract, deploy scripts, and Testnet UI are **preserved as the learning sandbox** — no production removal

### Testnet Marketplace (educational sandbox — preserved as-is)
- [x] Marketplace Soroban contract (register / mint / list / buy / delist / transfer / make_offer / accept_offer / reject_offer)
- [x] Testnet deploy + env wiring with graceful localStorage fallback
- [x] Live XLM balance reads (Horizon, auto-switches Testnet ↔ Mainnet)
- [x] Live ownership / listings / offers reads via Soroban RPC
- [x] Admin panel gated on `get_admin()` — register and mint assets via browser
- [x] Asset trade-state UX (minted / listed / owned by me / owned by other / unminted)
- [x] Offer board, transaction history, watchlist, portfolio dashboard

### Mainnet Achievement NFT
- [x] Achievement Soroban contract (`mint`, `has_achievement`, `to.require_auth()`)
- [x] Non-transferable by design — no transfer method on-chain
- [x] Mint flow + ProofScreen with transaction hash and Stellar Expert link
- [x] On-chain verification (persistent, independent of CosmosX frontend)
- [x] Mainnet deploy: `CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD`

### Marketplace Hub
- [x] Read-only Hub on Mainnet — never calls the Marketplace contract
- [x] Actions: View on Stellar Expert · Trade on Marketplace · View Collection · Marketplace Guide
- [x] External marketplace URL + collection URL + explorer base URL via env vars
- [x] Copy contract address and copy claim transaction hash
- [x] Honest messaging: "CosmosX does not host a Mainnet marketplace"
- [x] Falls back to marketplace homepage when no collection page is configured

### Core Platform
- [x] React + Vite + TanStack Start (SSR) app with 3D solar system landing
- [x] 8-planet learning path with per-planet curriculum structure
- [x] Mercury module fully interactive (8 lessons, quizzes, XP, progress persistence)
- [x] Planet unlocking system tied to curriculum completion

### Wallet & Identity
- [x] Stellar Wallets Kit / Freighter connect (browser-only, SSR-safe dynamic imports)
- [x] First-time wallet tutorial (6-step onboarding: Freighter install → keys → network → connect)
- [x] App-wide wallet state via `useSyncExternalStore`
- [x] WalletConnectButton with "New to wallets?" helper trigger

### Educational Overlay
- [x] FreighterSimulator (educational modal, 6 contexts: wallet-connect, signing, keys, transaction, nft-mint, marketplace-trade)
- [x] Teaching tool only — never signs transactions or generates keys

### Mainnet Readiness
- [x] Frontend fully env-driven — `VITE_STELLAR_NETWORK=PUBLIC` switches entire stack
- [x] Wallet kit network auto-switches on env var
- [x] Stellar Expert links auto-switch (testnet ↔ public)
- [x] Horizon URL auto-switches (testnet ↔ mainnet)
- [x] `.env.mainnet.example` provided (with Hub config section)
- [x] `DEPLOYMENT.md` Mainnet section with step-by-step path

### Docs
- [x] `README.md`, `CONTRACTS.md`, `ADMIN_GUIDE.md`, `USER_GUIDE.md`, `ROADMAP.md`
- [x] `DEPLOYMENT.md` with both Testnet and Mainnet sections
- [x] Marketplace contract deployment documented as **optional/developer**

---

## ⚙️ Near-term (post-MVP polish)

These are required before a public launch but not blocking the demo:

- [ ] Redeploy marketplace WASM with panic-free reads/writes — activates `Result`/`Option` error model on-chain (currently requires WASM rebuild)
- [ ] Re-seed demo assets after redeploy (register + mint 12 canonical exoplanets)
- [ ] Offer UX polish (made vs received filters, clearer non-escrow disclaimer)
- [ ] Performance: 3D canvas LOD + lazy load exoplanet textures
- [ ] Pin external marketplace URL for the production Hub (per environment)

---

## 🗺️ Future — Platform Expansion

### Learning Path
- [ ] Venus module (cryptography, hash breaking, avalanche effect)
- [ ] Earth module (consensus: PoW, PoS, Stellar SCP)
- [ ] Mars module (first real wallet — guided live Testnet transaction)
- [ ] Jupiter–Neptune modules (smart contracts, tokens, NFTs, real wallet + Mainnet)

### Achievement NFTs
- [ ] Per-planet Achievements (one NFT per completed planet)
- [ ] Optional composite "CosmosX Graduate" achievement
- [ ] On-chain metadata upgrades (name, image, attributes)

### Community & Social
- [ ] Leaderboard backed by Supabase (currently local XP)
- [ ] Achievement sharing cards (social proof links)
- [ ] Multiplayer consensus simulator (Earth module)
- [ ] DAO / governance (long-term)

### Infrastructure
- [ ] AI tutor companion (personalized learning hints)
- [ ] Mobile-optimized wallet connect (WalletConnect bridge)
- [ ] Mainnet contract ops hardening (TTL fees, monitoring, health dashboard)

---

> **Current track**: Education-first product. The Testnet Marketplace remains a live learning sandbox; the Mainnet experience is the Achievement NFT plus the read-only Hub. Do not implement unscoped features without confirming against the current priority list.
