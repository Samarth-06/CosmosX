# CosmosX User Guide

CosmosX is an education platform built on Stellar. There are two distinct
user experiences depending on which network you connect to.

## The user journey

```
Learn        →   Experiment on Testnet   →   Earn on Mainnet   →   Trade externally
(planets)        (full marketplace UX)       (Achievement NFT)      (via external market)
```

| Step | What happens | Network |
|------|--------------|---------|
| **Learn** | Work through the planet curriculum (Mercury → Neptune). | Either |
| **Experiment** | Trade on the live Testnet Marketplace — list, buy, offer, transfer. | Testnet only |
| **Earn** | Mint a verified, soulbound Achievement NFT to your own wallet. | Mainnet |
| **Trade** | List/bid/transfer your Achievement on an external Stellar marketplace. | External |

---

## Testnet Marketplace (learning sandbox)

> The Testnet Marketplace is a **full live trading product** — a Soroban
> contract, a deploy script, and a complete UI. It exists so you can
> practice wallet flows, listings, offers, and transfers without any
> financial risk.

### What you are trading

Marketplace assets are **tradeable exoplanet collectibles** on Stellar Testnet. They are **not** achievement NFTs.

- Achievement badges (learning path) are soulbound and never appear as marketplace inventory.
- FreighterSimulator on planet modules is an educational overlay — separate from real Freighter trades.

### Connect

1. Install [Freighter](https://www.freighter.app/) and switch to **Testnet**.
2. Fund via [Friendbot](https://laboratory.stellar.org/#account-creator) if balance is zero.
3. Open **Marketplace** → Connect Wallet.
4. Live XLM balance comes from Horizon when the contract is configured.

### Asset states (what badges mean)

| Badge | Meaning | Buy | List | Offer |
|-------|---------|-----|------|-------|
| Not registered | Not on the contract | ✗ | ✗ | ✗ |
| Not minted | Registered, no owner yet | ✗ | ✗ | ✗ |
| Owned by me | You own it, not listed | ✗ | ✓ | ✗ |
| Listed by me | You own it and listed it | ✗ | ✓ (edit price) | ✗ |
| Listed | Someone else listed it | ✓ | ✗ | ✓ |
| Owned by another wallet | Minted, not listed | ✗ | ✗ | ✓ |
| Syncing / Local catalog | Loading or fallback mode | ✗ | limited | ✗ |

**You cannot buy your own asset.** The UI shows "You already own this asset" and disables Buy.

### Trading flow

1. **Buy** — only when the asset is listed by another wallet and you can afford the ask.
2. **List** — only for assets you own; set price in XLM.
3. **Delist** — cancel your listing before transferring.
4. **Offer** — bid on minted assets you do not own (offers are recorded on-chain but **not escrowed** yet).
5. **Accept / reject offer** — only if you own the asset.

### Dashboard (Testnet)

Marketplace → **Dashboard** shows:

- Wallet address and live XLM balance (or local stub balance)
- Owned assets, active listings, offers made / received
- Portfolio valuation (local + listing prices)
- Contract health, last sync time, explorer link
- **Admin** tab only if your wallet is the Foundation admin (Testnet only)

### Live vs fallback (Testnet)

| Mode | When | Behavior |
|------|------|----------|
| Live on-chain | `VITE_MARKETPLACE_CONTRACT_ID` set and RPC OK | Ownership / listings / offers from Soroban |
| Local fallback | Env missing or RPC error | `localStorage` store; clear "fallback / degraded" status; app does not crash |

### Troubleshooting (Testnet)

| Symptom | Likely cause |
|---------|----------------|
| "Not minted" on many planets | Correct for unminted catalog IDs; Foundation has only minted a subset |
| Buy fails / trap | Asset not listed, self-buy, or outdated contract WASM — see ADMIN_GUIDE redeploy |
| Balance 0 | Need Friendbot Testnet XLM |
| Admin tab missing | Connected wallet ≠ `get_admin()` |

### Explorer (Testnet)

Use Stellar Expert Testnet links from successful tx toasts or the dashboard contract link.

---

## Mainnet Achievement NFT

> The Mainnet product is the Achievement NFT. Trading on Mainnet happens
> on an **external Stellar NFT marketplace** — the CosmosX UI does not host
> a Mainnet marketplace.

### Earning your Achievement

1. Switch Freighter to **Mainnet**.
2. Complete a planet mission (Mercury is the first one).
3. On the completion screen, click **Claim Achievement**.
4. Sign the mint transaction in your wallet. The transaction is irreversible
   but free of charge beyond network fees.
5. Your Achievement is now in your wallet. The dashboard's **Blockchain
   Proof** panel shows the transaction hash and re-verifies the holding
   on-chain.

### Trading your Achievement

Once your Achievement is in your wallet, you can trade it on any compatible
external Stellar NFT marketplace.

1. Open the Marketplace Hub at `/marketplace`.
2. Click **Trade on Marketplace** to open the configured external marketplace.
3. Sign the listing/bid/transfer in your wallet, on the external marketplace.

> CosmosX never holds custody of your assets and never signs transactions
> on your behalf. The Hub is a navigation aid only.

### Available Hub actions (Mainnet)

| Action | What it does |
|--------|--------------|
| View on Stellar Expert | Opens the Achievement contract on the block explorer |
| Trade on Marketplace | Opens the configured external marketplace (or collection page) |
| View Collection | Opens the configured collection page on the external marketplace |
| Marketplace Guide | Opens the in-app Marketplace Guide (Docs) |
| Copy Contract Address | Copies the Achievement contract ID to your clipboard |
| Copy Claim Transaction | Copies your mint transaction hash to your clipboard |

### Where to find the configured external marketplace

The Hub reads from these env vars (set in `.env.local`):

- `VITE_EXTERNAL_MARKETPLACE_URL` — where Trade goes
- `VITE_EXTERNAL_COLLECTION_URL` — optional collection deep link
- `VITE_EXPLORER_BASE_URL` — optional Stellar Expert base override

The default external marketplace is `https://stellarx.com`.

---

## Explorer (Mainnet)

The Achievement contract is live at
`CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD`.
Verify your claim at
<https://stellar.expert/explorer/public/contract/CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD>.
