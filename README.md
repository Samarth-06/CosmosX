# CosmosX 🚀

> **Maintainer Law** — This README is the **single source of truth**. Every route, feature, UI change, or architectural decision **must be reflected here** before merging. No exceptions.

---

**CosmosX** is an education platform built on Stellar. Each planet in our
solar system is a learning tier — Mercury is unlocked first and covers
blockchain fundamentals. As users complete each module, they unlock the next
planet and assemble that planet's spacecraft. The journey follows a single,
clear path:

> **Learn** — interactive, gamified curriculum, planet by planet
> **↓**
> **Experiment safely on Stellar Testnet** — practice transactions, wallet
> flows, and on-chain interactions without risk
> **↓**
> **Earn a verified Achievement NFT on Mainnet** — a soulbound credential
> minted by the player to their own wallet
> **↓**
> **Trade it through the Stellar ecosystem** — via external Stellar NFT
> marketplaces, never through a CosmosX contract

CosmosX does **not** host a production marketplace. The Marketplace route is a
read-only **Hub** on Mainnet: it surfaces your Achievement, links to the
Stellar block explorer, and sends you to an external marketplace to trade.

The Testnet Marketplace (the full tradeable exoplanet sandbox) remains
available as a **learning environment** — the on-chain product, the contract,
and the deploy scripts all stay in the repository for educational use.

---

## 🌌 Vision & Core Promise

> "Players repair a spacecraft communication system. They experience *why* blockchain exists before receiving an explanation. The aim is not to cover the most terms — it is to make the essential ideas stick."

| Goal | Description |
|------|-------------|
| **Primary** | Turn complete beginners into confident blockchain developers via active, hands-on learning |
| **Narrative** | Every planet is a mission campaign. Users don't "take a quiz" — they repair systems, catch sabotage, validate fuel transfers, and build consensus networks |
| **Differentiator** | Not MCQ-only. Every concept follows: `Action → Discovery → Theory Unlock → Reward` |
| **Long-term Hook** | Practice safely on Testnet, earn a Mainnet Achievement NFT, trade it externally |

---

## 🏛️ The 7 Non-Negotiable Teaching Rules (from Curriculum)

All UI and task design must respect these rules:
1. **Curiosity before vocabulary** — player sees the problem before the term appears
2. **Action before explanation** — every concept starts with manipulation, decision, or repair
3. **Short theory after discovery** — 80–130 word theory unlock, never a lecture
4. **Productive failure** — wrong moves show the consequence AND a recovery path
5. **Real-world intuition first** — use banks, Google Drive, UPI, Git before blockchain jargon
6. **No blockchain evangelism** — teach tradeoffs; give permission to choose a database
7. **Mercury is blockchain-agnostic** — Stellar is a brief preview only; deep Stellar dev starts on later planets

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | React 19 + Vite 8 | Core frontend SPA |
| **Routing** | TanStack Router (file-based) | Type-safe, auto-generated routing |
| **3D Rendering** | React Three Fiber + Three.js | Interactive 3D Solar System on landing page |
| **Animation** | Framer Motion + GSAP | Page transitions, liftoff cinematics, micro-animations |
| **Styling** | Tailwind CSS v4 | Design system — all utility classes |
| **UI Primitives** | Radix UI (Shadcn pattern) | Accessible headless components |
| **Data Queries** | TanStack Query | Server-state management, caching |
| **Progress State** | `localStorage` | Guest-mode progress; Testnet marketplace fallback mode |
| **Auth** | Supabase Auth | Session management, profile persistence, and security |
| **Wallet** | Stellar Wallets Kit (Freighter + xBull) | Achievement minting + Testnet marketplace signing |
| **Testnet Trading** | Soroban marketplace contract | Educational Testnet sandbox; full trading UX |
| **Mainnet Trading** | External Stellar NFT marketplace (out of app) | Achievement NFT trading — no CosmosX contract is involved |
| **Fonts** | Space Grotesk, Inter, JetBrains Mono | Headings, body text, terminal/code respectively |

---

## 📁 Project Structure

```
CosmosX-main/
├── public/                                  # Static assets (favicon, OG images)
├── contracts/
│   ├── achievement/                         # Soulbound NFT Soroban contract (Rust)
│   └── marketplace/                         # Tradeable collectibles Soroban contract (Rust, Testnet educational)
│       └── scripts/deploy-testnet.sh          # Testnet deploy script
├── src/
│   ├── assets/
│   │   └── planets/                         # Planet texture images
│   ├── components/
│   │   ├── Nav.tsx                          # Top navigation bar
│   │   ├── HeroContent.tsx                  # Landing page hero
│   │   ├── SolarSystem.tsx                  # 3D interactive Solar System
│   │   ├── PlanetTooltip.tsx                # Hover card showing planet info
│   │   ├── FreighterSimulator.tsx           # Educational overlay (wallet / signing lessons)
│   │   ├── NFTCard.tsx                      # Testnet exoplanet collectible card
│   │   ├── MarketplaceHub.tsx               # Mainnet read-only Hub (links to external marketplace)
│   │   ├── Planet3DViewer.tsx               # 3D rotating planet viewer
│   │   └── module/                          # Mercury module task components
│   ├── features/
│   │   ├── achievements/
│   │   │   ├── useWallet.ts             # App-wide wallet state (useSyncExternalStore)
│   │   │   ├── useMintAchievement.ts    # Achievement NFT minting logic
│   │   │   ├── useXlmBalance.ts         # Live XLM balance poller
│   │   │   ├── MintButton.tsx           # UI trigger for minting
│   │   │   ├── ProofScreen.tsx          # Post-mint on-chain proof panel (with external trade link on Mainnet)
│   │   │   ├── WalletConnectButton.tsx  # Connect/disconnect + first-time tutorial trigger
│   │   │   └── WalletTutorial.tsx       # 6-step first-time onboarding tutorial
│   │   └── marketplace/
│   │       ├── useMarketplaceChainState.ts  # On-chain snapshot (ownership/listings/offers) — Testnet only
│   │       ├── assetStatus.ts               # Trade status resolver (canBuy, canOffer, etc.) — Testnet only
│   │       ├── AdminPanel.tsx               # Admin dashboard (Testnet only)
│   │       └── readMarketplace.ts           # Testnet reads
│   ├── lib/
│   │   ├── stellar/
│   │   │   ├── network.ts               # Single source of truth for network config
│   │   │   ├── hub.ts                    # External marketplace / collection / explorer URL config
│   │   │   ├── walletKit.ts             # Env-driven wallet kit init (browser-only)
│   │   │   ├── balance.ts               # Horizon XLM balance reader
│   │   │   └── marketplace-contract.ts  # All Soroban marketplace contract calls (Testnet)
│   │   ├── planets.ts                   # Planet data config
│   │   ├── exoplanets-data.ts           # 12 tradeable Testnet exoplanet collectibles
│   │   ├── mercury-curriculum.ts        # Full Mercury module content
│   │   ├── marketplace-store.ts         # localStorage Testnet marketplace state + fallback mode
│   │   ├── user-store.ts                # User XP, progress, achievements
│   │   └── planet-academies.ts          # Non-Mercury planet academy completion tracking
│   ├── routes/
│   │   ├── __root.tsx                   # Root layout: HTML shell, auth modal, error boundary
│   │   ├── index.tsx                    # Landing page: 3D Solar System + Hero
│   │   ├── marketplace.tsx              # Renders <MarketplaceHub /> on Mainnet, live Testnet marketplace on Testnet
│   │   ├── dashboard.tsx                # User achievements, XP, on-chain proof
│   │   ├── leaderboard.tsx              # Global XP leaderboard
│   │   ├── community.tsx                # Community feed + events
│   │   ├── docs.tsx                     # In-app documentation hub
│   │   └── planets/
│   │       ├── mercury.tsx              # Mercury: full 8-module interactive campaign
│   │       ├── venus.tsx                # Venus preview (Cryptography)
│   │       ├── earth.tsx  …             # Earth–Neptune: unlockable planet previews
│   │       └── $planet.tsx              # Dynamic planet route (Academy)
│   ├── routeTree.gen.ts                 # ⚠️ Auto-generated by TanStack Router — DO NOT EDIT
│   ├── router.tsx                       # Router instance + QueryClient setup
│   ├── server.ts                        # Nitro server entry point
│   ├── start.ts                         # App bootstrap / entry
│   └── styles.css                       # Global CSS, Tailwind directives, CSS variables
├── .env.testnet.example                 # Testnet env template — copy to .env.local
├── .env.mainnet.example                 # Mainnet env template — copy to .env.local for Mainnet
├── DEPLOYMENT.md                        # Deploy guide (Testnet + Mainnet path)
├── CONTRACTS.md                         # Soroban contract API reference
├── ADMIN_GUIDE.md                       # Foundation wallet operations (Testnet)
├── USER_GUIDE.md                        # Player trading guide (Testnet)
├── ROADMAP.md                           # What is done, near-term, and future
├── package.json                         # name: cosmos-x
├── vite.config.ts
├── tsconfig.json,
├── AGENTS.md                                # Rules for AI agents working in this repo
└── README.md                                # ← You are here
```

---

## 🗺️ Routing Table & Architecture

TanStack Router is configured for **file-based routing** where routes in `src/routes/` are auto-linked:

| Path | Component File | Description |
|------|----------------|-------------|
| `/` | `routes/index.tsx` | Main Solar Orbit landing page with interactive 3D Solar System (R3F) and Hero journey maps. |
| `/planets/mercury` | `routes/planets/mercury.tsx` | Immersive Mercury Space Escape Room cockpit simulator, tracking 8 modules and launch transitions. |
| `/planets/$planet` | `routes/planets/$planet.tsx` | Dynamic planet preview academy launcher mapping to `<PlanetAcademy planetId={planet} />`. |
| `/planets/venus` | `routes/planets/venus.tsx` | Venus placeholder (concept: Cryptography & Keys). |
| `/planets/earth` | `routes/planets/earth.tsx` | Earth placeholder (concept: Consensus & Networks). |
| `/planets/mars` | `routes/planets/mars.tsx` | Mars placeholder (concept: Wallets & Transactions). |
| `/planets/jupiter` | `routes/planets/jupiter.tsx` | Jupiter placeholder (concept: Smart Contracts). |
| `/planets/saturn` | `routes/planets/saturn.tsx` | Saturn placeholder (concept: Tokens & Assets). |
| `/planets/uranus` | `routes/planets/uranus.tsx` | Uranus placeholder (concept: NFTs & Ownership). |
| `/planets/neptune` | `routes/planets/neptune.tsx` | Neptune placeholder (concept: The Final Launch). |
| `/dashboard` | `routes/dashboard.tsx` | User profile, XP, badges, blockchain proof. |
| `/marketplace` | `routes/marketplace.tsx` | On **Mainnet** → renders `<MarketplaceHub />` (read-only, external links). On **Testnet** → live tradeable exoplanet marketplace. |
| `/leaderboard` | `routes/leaderboard.tsx` | Global leaderboard. |
| `/community` | `routes/community.tsx` | Community feed + events. |
| `/docs` | `routes/docs.tsx` | In-app documentation hub. |

### Routing Telemetry Flows
1. **Interactive Entry**: Landing Page (`/`) ➔ Canvas click on Mercury ➔ routes to `/planets/mercury`.
2. **Escaping Orbit**: Solver compiles 8 spacecraft parts ➔ opens cockpit final verification ➔ activates warpspeed liftoff checklist ➔ departs orbit ➔ landing thrusters descending ➔ routes to `/planets/venus`.
3. **Curriculum Reset**: Reset CTA clears local progress ➔ returns to start of Module 1.
4. **Mainnet Marketplace**: `/marketplace` on Mainnet renders the read-only Hub; the `Trade` and `View Collection` actions open the configured external marketplace in a new tab. The CosmosX Marketplace contract is **not** invoked from the Mainnet UI.

---

## 🪐 The CosmosX User Journey

```
1. LEARN
   └─ Work through the planet curriculum (Mercury → Neptune).
      Each module: action → discovery → theory unlock → reward.

2. EXPERIMENT SAFELY ON TESTNET
   └─ The Testnet Marketplace is a full live trading sandbox:
      register / mint / list / buy / offer / transfer.
      No real money; Friendbot funds your Testnet wallet.

3. EARN A VERIFIED ACHIEVEMENT NFT ON MAINNET
   └─ After completing a planet, the player mints a soulbound
      Achievement NFT to their own wallet on Stellar Mainnet.
      On-chain proof persists independently of the CosmosX UI.

4. TRADE THROUGH THE STELLAR ECOSYSTEM
   └─ The /marketplace route on Mainnet is a read-only Hub that
      links to an external Stellar NFT marketplace. CosmosX does
      not custody, list, or transfer your assets.
```

---

## 🌌 Achievement NFT on Mainnet

Mercury's completion screen mints a **real on-chain achievement** to the
player's own Stellar wallet — a verified Mainnet credential, not a mock.

| | |
|---|---|
| **Network** | Mainnet (`Public Global Stellar Network ; September 2015`) |
| **Contract ID** | `CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD` |
| **Verify** | https://stellar.expert/explorer/public/contract/CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD |
| **Contract source** | [`contracts/achievement/`](contracts/achievement/) (Soroban / Rust) |
| **Trade** | Via an external Stellar NFT marketplace — see the Marketplace Hub |

**How it works.** When a player finishes Mercury, the completion screen shows
a "Claim your on-chain proof" panel. They connect a wallet (Freighter or
xBull via [Stellar Wallets Kit](https://github.com/Creit-Tech/Stellar-Wallets-Kit)),
click **Claim Achievement**, and sign the mint transaction *in their own
wallet*. The contract's `mint(to)` requires `to.require_auth()`, so the
player authorizes their own achievement — no hidden backend key. The
dashboard's **Blockchain Proof** panel persists a link to the claim
transaction and re-verifies it live on-chain via `has_achievement`.

**How trading works.** Once the Achievement is in the player's wallet, they
can trade it through any compatible Stellar NFT marketplace. The
Marketplace Hub at `/marketplace` is a friendly entry point that opens the
configured external marketplace in a new tab. The Hub never hosts a listing
and never signs a transfer on the player's behalf.

**Architecture.** All Stellar code lives behind two folders so mission/curriculum
code never imports the SDK directly:
- `src/lib/stellar/` — network config + wallet-kit singleton (browser-only, SSR-safe)
- `src/features/achievements/` — `useWallet`, `useMintAchievement`, `WalletConnectButton`, `MintButton`, `ProofScreen`

**Setup.** Copy `.env.mainnet.example` → `.env.local` and set
`VITE_ACHIEVEMENT_CONTRACT_ID` to the deployed contract ID above. Then
`npm run dev`.

---

## 🧪 Testnet Marketplace (educational sandbox)

The Testnet Marketplace is the full live product: a Soroban
tradeable-exoplanet contract with register / mint / list / buy / delist /
transfer / make_offer / accept_offer / reject_offer. It is the place to
**learn** how on-chain markets work without financial risk.

The contract, deploy scripts, and UI are unchanged from the previous
release. See [`CONTRACTS.md`](CONTRACTS.md) and
[`contracts/marketplace/DEPLOYMENT.md`](contracts/marketplace/DEPLOYMENT.md).

When `VITE_STELLAR_NETWORK=TESTNET` the `/marketplace` route renders this
full marketplace. When `VITE_STELLAR_NETWORK=PUBLIC` it renders the
read-only Hub instead.

## 🔐 Auth Strategy (Phase 2)

> **Decision**: Build Mercury core experience as Guest Mode (localStorage) first. Add Supabase Auth once the core UX is polished. Guest progress will migrate to the authenticated account on first login.

**Planned Supabase schema:**

```sql
-- Auth handled by Supabase Auth
profiles          (id uuid, username text, avatar_url text, created_at timestamptz)

-- Per-task learning progress
planet_progress   (id, user_id, planet_id, module_id, task_id, score, max_score, passed, completed_at)

-- Spacecraft assembly state
spacecraft_state  (id, user_id, planet_id, assembled_parts int[], all_complete bool)

-- Trading economy (Testnet only)
wallet            (id, user_id, xlm_testnet_balance numeric, testnet_address text)
transactions      (id, from_user, to_user, asset text, amount numeric, tx_hash text, created_at)
rocket_skins      (id, skin_id text, rarity text, owner_user_id uuid, on_chain_token_id text)
skin_listings     (id, skin_id text, asking_price numeric, seller_id uuid, active bool)
```

---

## ⚙️ Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Lint
npm run lint

# Format code
npm run format
```

---

## 📋 Development Phases

| Phase | Focus | Status |
|-------|-------|--------|
| **Phase 1** | Mercury — all 8 modules, tasks, terminal sim, scoring, verification, finale | 🔨 In Progress |
| **Phase 2** | Supabase Auth + progress persistence + user dashboard | ⏳ Planned |
| **Phase 3** | Venus → Neptune planet pages | ⏳ Planned |
| **Phase 4** | Real terminal: Xterm.js + WebContainers | ⏳ Planned |
| **Phase 5** | Testnet marketplace (educational sandbox) | ✅ Live on Testnet (see CONTRACTS.md / ROADMAP.md) |
| **Phase 6** | Stabilisation: admin audit, dead-code removal, docs, contract hardening | ✅ Complete on source. Testnet WASM redeploy pending. |
| **Phase 7** | Education-first product: Mainnet Achievement NFT + external marketplace Hub | ✅ Implemented |

---

## 📘 Docs (Stellar / Marketplace)

| Doc | Purpose |
|-----|---------|
| [DEPLOYMENT.md](DEPLOYMENT.md) | Env + deploy overview |
| [CONTRACTS.md](CONTRACTS.md) | Achievement vs marketplace APIs |
| [ADMIN_GUIDE.md](ADMIN_GUIDE.md) | Foundation wallet / admin tab (Testnet) |
| [USER_GUIDE.md](USER_GUIDE.md) | Testnet trader UX and asset states |
| [ROADMAP.md](ROADMAP.md) | Done / near-term / product direction |
| [contracts/marketplace/DEPLOYMENT.md](contracts/marketplace/DEPLOYMENT.md) | Live contract IDs (Testnet) |
