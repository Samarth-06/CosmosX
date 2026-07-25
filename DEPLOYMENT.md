# Deployment — CosmosX

CosmosX has two distinct environments, with different purposes:

| Environment | Purpose | On-chain activity |
|-------------|---------|-------------------|
| **Testnet** | Educational sandbox for the full Marketplace product (buy/sell/offer/transfer) | Live Soroban contracts (Achievement + Marketplace) |
| **Mainnet** | Production education platform — Achievement NFT only. Trading happens on external marketplaces, not in-app. | Achievement contract only. Marketplace contract is **not** invoked. |

The Mainnet `/marketplace` route renders a read-only **Hub** that links out to
an external Stellar NFT marketplace. No CosmosX contract is involved.

---

## Testnet (default)

Primary deployment logs:

- Marketplace: [`contracts/marketplace/DEPLOYMENT.md`](contracts/marketplace/DEPLOYMENT.md)
- Achievement: [`contracts/achievement/DEPLOYMENT.md`](contracts/achievement/DEPLOYMENT.md)

### Frontend env (Testnet)

Copy `.env.testnet.example` → `.env.local`:

```env
VITE_STELLAR_NETWORK=TESTNET
VITE_STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
VITE_STELLAR_RPC_URL=https://soroban-testnet.stellar.org
VITE_STELLAR_HORIZON_URL=https://horizon-testnet.stellar.org
VITE_ACHIEVEMENT_CONTRACT_ID=C...
VITE_MARKETPLACE_CONTRACT_ID=C...
VITE_MARKETPLACE_TOKEN_ID=C...

# Marketplace Hub — informational on Testnet
VITE_EXTERNAL_MARKETPLACE_URL=https://stellarx.com
VITE_EXTERNAL_COLLECTION_URL=
VITE_EXPLORER_BASE_URL=https://stellar.expert/explorer/testnet
```

Without marketplace contract IDs, the UI runs in **localStorage fallback** mode — still fully functional for demonstration.

### Marketplace deploy (Testnet summary)

```bash
cd contracts/marketplace
export MARKETPLACE_ADMIN_ADDRESS=GDZO4YDPSFISBU5CZKAHNIDB3R6XPLEWWPSAW7HAJKYSTB6RIL5U7N6K
bash scripts/deploy-testnet.sh
# Paste Contract ID + Token ID into .env.local
# Then use the Admin Dashboard in the browser to register_asset and mint_to
```

After changing Rust sources that affect ABI or panic behavior, **redeploy** and update env. Frontend read-path mitigations (`get_minted_supply` before `owner_of`) reduce traps on older WASM but do not replace a redeploy for write-path fixes.

---

## Mainnet readiness

### What is Mainnet-ready today

| Component | Status |
|-----------|--------|
| Frontend network selection | ✅ Env-driven (`VITE_STELLAR_NETWORK=PUBLIC`) |
| Mainnet Achievement contract | ✅ Deployed — `CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD` |
| Wallet kit network | ✅ Reads `VITE_STELLAR_NETWORK` — no code change needed |
| Horizon URL | ✅ Auto-switches to `https://horizon.stellar.org` on PUBLIC |
| Stellar Expert links | ✅ Auto-switches to `https://stellar.expert/explorer/public` |
| Marketplace Hub | ✅ Read-only — links to external marketplace, no on-chain calls |
| `.env.mainnet.example` | ✅ Provided — copy to `.env.local` for Mainnet |
| Soroban RPC | ⚙️ Set `VITE_STELLAR_RPC_URL` to a Mainnet RPC endpoint |
| Marketplace contract on Mainnet | ❌ Not deployed — **not required** for the production flow |

### Mainnet env

Copy `.env.mainnet.example` → `.env.local`:

```env
VITE_STELLAR_NETWORK=PUBLIC
VITE_STELLAR_NETWORK_PASSPHRASE=Public Global Stellar Network ; September 2015
VITE_STELLAR_RPC_URL=https://soroban-rpc.mainnet.stellar.gateway.fm
VITE_STELLAR_HORIZON_URL=https://horizon.stellar.org
VITE_ACHIEVEMENT_CONTRACT_ID=CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD

# Marketplace Hub — required for the production user flow
VITE_EXTERNAL_MARKETPLACE_URL=https://stellarx.com
VITE_EXTERNAL_COLLECTION_URL=
VITE_EXPLORER_BASE_URL=https://stellar.expert/explorer/public
```

### Hub configuration

The Marketplace Hub is configured entirely through env vars so a deployment
can point at a different external marketplace or collection page without
code changes.

| Variable | Purpose | Default |
|----------|---------|---------|
| `VITE_EXTERNAL_MARKETPLACE_URL` | Where the "Trade on Marketplace" button sends users | `https://stellarx.com` |
| `VITE_EXTERNAL_COLLECTION_URL` | Optional deep link to the CosmosX collection page | empty (falls back to marketplace URL) |
| `VITE_EXPLORER_BASE_URL` | Optional Stellar Expert base override (otherwise auto-switches on network) | per network |

### Mainnet deploy path

> The Achievement contract is already deployed to Mainnet. The Marketplace
> contract is **not** part of the production Mainnet user flow; the deploy
> section below is preserved as optional developer documentation.

#### 1. Achievement contract (already deployed)

Live on Mainnet: `CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD`.
Explorer: <https://stellar.expert/explorer/public/contract/CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD>

To re-deploy (only if the contract needs to change):
```bash
cd contracts/achievement
# Set the admin address and run the deploy script (to be created):
export ACHIEVEMENT_ADMIN_ADDRESS=<your-freighter-mainnet-address>
bash scripts/deploy-mainnet.sh
# Note the contract ID → set VITE_ACHIEVEMENT_CONTRACT_ID
```

#### 2. (Optional) Marketplace contract — Testnet sandbox only

> The Mainnet product does not require a Marketplace contract. The Trade
> action is handled by an external marketplace. This step is preserved
> for developer use only (e.g. running a parallel Testnet deployment for
> demos).

```bash
cd contracts/marketplace
export MARKETPLACE_ADMIN_ADDRESS=<your-freighter-mainnet-address>
bash scripts/deploy-mainnet.sh
# Note the Contract ID and XLM SAC ID → set VITE_MARKETPLACE_CONTRACT_ID, VITE_MARKETPLACE_TOKEN_ID
```

#### 3. Update .env.local with Mainnet values and restart dev server

```bash
npm run dev
```

#### 4. (Testnet only) Register and mint assets via Admin Dashboard

Open the app on Testnet, connect Freighter with the admin wallet, navigate
to Marketplace → Dashboard → Admin tab, and register/mint assets. The
admin tab is only visible on Testnet — Mainnet has no Marketplace contract
and no admin surface.

### Security notes for Mainnet

- Achievement admin controls `mint`. It cannot be changed after `initialize()`. Guard it carefully.
- The deploy wallet (fee-payer) is separate from the admin wallet — it only signs deploys and never touches player assets.
- No secrets are stored in the frontend. All private key operations happen in Freighter.
- The Mainnet UI never signs marketplace transactions; all trading happens on the external marketplace the user is redirected to.
- Never commit `.env.local` to version control.

---

## Verify (both networks)

1. `cargo test --manifest-path contracts/marketplace/Cargo.toml`
2. `npm run build` (or `npx tsc --noEmit`)
3. **Testnet**: Connect Freighter with admin wallet → Admin tab visible
4. **Testnet**: Connect with any other wallet → Admin tab hidden
5. **Testnet**: Buy disabled when you already own the asset
6. **Mainnet**: Navigate to `/marketplace` → Marketplace Hub is shown
7. **Mainnet**: Trade button opens the external marketplace in a new tab
8. Stellar Expert links resolve to the correct network (testnet or public)

---

## Docs index

| Doc | Audience |
|-----|----------|
| [README.md](README.md) | Product overview |
| [CONTRACTS.md](CONTRACTS.md) | Contract API + errors |
| [ADMIN_GUIDE.md](ADMIN_GUIDE.md) | Foundation wallet ops (Testnet) |
| [USER_GUIDE.md](USER_GUIDE.md) | Testnet trader UX |
| [ROADMAP.md](ROADMAP.md) | What's next |
