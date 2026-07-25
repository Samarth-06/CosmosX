#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════
# CosmosX Marketplace Contract — MAINNET Deployment Script
# ═══════════════════════════════════════════════════════════════════════════
#
# Builds marketplace.wasm, deploys to Stellar Mainnet via the alchemy-mainnet
# network alias, initializes the contract (admin + XLM SAC), and prints the
# exact VITE_MARKETPLACE_* env vars to paste into .env.local.
#
# Uses the same alchemy-mainnet alias that successfully deployed the
# Achievement contract. Do NOT change this to the built-in "mainnet" alias.
#
# ─── Prerequisites ───────────────────────────────────────────────────────────
#
#  1. Stellar CLI installed and alchemy-mainnet alias configured:
#        stellar network add alchemy-mainnet \
#          --rpc-url  "https://stellar-mainnet.g.alchemy.com/v2/<your-key>" \
#          --network-passphrase "Public Global Stellar Network ; September 2015"
#
#  2. A funded Mainnet deployer key (pays deploy + initialize fees):
#        stellar keys generate cosmosx-mainnet-deployer
#        # Send 5–10 real XLM to the printed address from your exchange / Freighter
#        # Verify: stellar keys address cosmosx-mainnet-deployer
#
#  3. Rust + wasm32v1-none target installed:
#        rustup target add wasm32v1-none
#
#  4. Set your Freighter Mainnet wallet as admin (recommended):
#        export MARKETPLACE_ADMIN_ADDRESS=G...
#     Without this the deployer key becomes the on-chain admin. That works, but
#     means the Admin Dashboard (which signs via Freighter) can't call admin-only
#     functions like register_asset / mint_to.
#
# ─── Admin vs Deployer ────────────────────────────────────────────────────────
#  DEPLOYER — CLI key name that signs + pays fees for deploy + initialize txs.
#             Does NOT need to match the admin address.
#             Default: cosmosx-mainnet-deployer
#
#  ADMIN    — Address stored on-chain by initialize(). Returned by get_admin().
#             The Admin Dashboard (Freighter) must connect with this wallet to
#             call register_asset() and mint_to() after deploy.
#             Default: the DEPLOYER's own public key (override recommended).
#
# ─── Override env vars ────────────────────────────────────────────────────────
#  MARKETPLACE_DEPLOYER       CLI key name (default: cosmosx-mainnet-deployer)
#  MARKETPLACE_ADMIN_ADDRESS  On-chain admin G-address (default: deployer address)
#  MARKETPLACE_NETWORK        Stellar CLI network alias (default: alchemy-mainnet)
#
# ─── Cost estimate ────────────────────────────────────────────────────────────
#  - WASM build:     free (local)
#  - WASM upload:    ~1–3 XLM (Mainnet resource fees; Soroban is heavier than Testnet)
#  - Contract deploy: ~0.1 XLM
#  - Initialize call: ~0.001 XLM
#  - Total budget:   5–10 XLM on the deployer key to be safe
#
# ─── After this script ────────────────────────────────────────────────────────
#  1. Paste the printed VITE_MARKETPLACE_* vars into .env.local
#  2. Restart: npm run dev
#  3. Connect Freighter (Mainnet) with your ADMIN wallet
#  4. Open: Marketplace → Dashboard → Admin tab
#  5. Register each exoplanet asset with "Register Asset"
#  6. Mint initial editions with "Mint to address"
#  7. Update contracts/marketplace/DEPLOYMENT.md with the contract ID
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

# Resolve contract root (parent of this scripts/ dir) so the script runs from
# any working directory.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$SCRIPT_DIR"

# ── Network ───────────────────────────────────────────────────────────────────
# Always use alchemy-mainnet — the same alias that deployed the Achievement
# contract successfully. Never use the built-in "mainnet" alias.
NETWORK="${MARKETPLACE_NETWORK:-alchemy-mainnet}"

# ── Identity / address resolution ─────────────────────────────────────────────
DEPLOYER="${MARKETPLACE_DEPLOYER:-cosmosx-mainnet-deployer}"
DEPLOYER_ADDRESS="$(stellar keys address "$DEPLOYER" 2>/dev/null)" || {
  echo ""
  echo "  ✗ ERROR: Stellar CLI key '$DEPLOYER' not found."
  echo ""
  echo "  Create it with:"
  echo "      stellar keys generate $DEPLOYER"
  echo "  Then send 5–10 XLM to the printed address before re-running this script."
  echo ""
  exit 1
}

ADMIN_ADDRESS="${MARKETPLACE_ADMIN_ADDRESS:-$DEPLOYER_ADDRESS}"

# ── Header ────────────────────────────────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════════════════════════════"
echo "  CosmosX Marketplace Contract — MAINNET Deploy"
echo "═══════════════════════════════════════════════════════════════════"
echo "  Network   : $NETWORK"
echo "  Deployer  : $DEPLOYER"
echo "  Deployer  : $DEPLOYER_ADDRESS"
echo "  Admin     : $ADMIN_ADDRESS"
echo "═══════════════════════════════════════════════════════════════════"
echo ""

if [ "$ADMIN_ADDRESS" = "$DEPLOYER_ADDRESS" ]; then
  echo "  ⚠️  Admin is the same as the deployer key."
  echo "  ⚠️  The Admin Dashboard signs via Freighter, which cannot access CLI keys."
  echo "  ⚠️  To use the Admin Dashboard, re-run with:"
  echo "  ⚠️      export MARKETPLACE_ADMIN_ADDRESS=<your-freighter-mainnet-address>"
  echo ""
fi

echo "  ⚠️  This deploys to MAINNET using REAL XLM."
echo "  ⚠️  Estimated cost: ~3–5 XLM from the deployer key."
echo ""
read -rp "  Continue? [y/N] " confirm
if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
  echo "  Aborted."
  exit 1
fi

# ── Step 1: Build ─────────────────────────────────────────────────────────────
echo ""
echo "▶ [1/4] Building marketplace.wasm (release)..."
stellar contract build

WASM="target/wasm32v1-none/release/marketplace.wasm"
if [ ! -f "$WASM" ]; then
  echo ""
  echo "  ✗ ERROR: WASM not found at $WASM"
  echo "  Make sure Rust and wasm32v1-none are installed:"
  echo "      rustup target add wasm32v1-none"
  exit 1
fi

WASM_SIZE=$(wc -c < "$WASM")
echo "  ✓ Built: $WASM (${WASM_SIZE} bytes)"

# ── Step 2: Resolve XLM SAC address on Mainnet ───────────────────────────────
echo ""
echo "▶ [2/4] Resolving XLM native SAC address on $NETWORK..."
XLM_SAC_ID="$(stellar contract id asset \
  --asset native \
  --network "$NETWORK")"
echo "  ✓ XLM SAC: $XLM_SAC_ID"

# ── Step 3: Deploy the contract ───────────────────────────────────────────────
echo ""
echo "▶ [3/4] Deploying marketplace contract to Mainnet..."
echo "  This uploads the WASM and creates the contract instance."
echo "  The CLI deployer key signs and pays fees — Freighter is NOT involved here."
echo ""

CONTRACT_ID="$(stellar contract deploy \
  --wasm "$WASM" \
  --source "$DEPLOYER" \
  --network "$NETWORK" \
  --fee 1000000)"

if [ -z "$CONTRACT_ID" ]; then
  echo "  ✗ ERROR: deploy returned an empty contract ID. Check the output above."
  exit 1
fi

echo "  ✓ Contract ID: $CONTRACT_ID"

# ── Step 4: Initialize ────────────────────────────────────────────────────────
echo ""
echo "▶ [4/4] Initializing contract..."
echo "  admin : $ADMIN_ADDRESS"
echo "  token : $XLM_SAC_ID"
echo ""

stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$DEPLOYER" \
  --network "$NETWORK" \
  --fee 100000 \
  -- \
  initialize \
  --admin "$ADMIN_ADDRESS" \
  --token "$XLM_SAC_ID"

echo "  ✓ Initialized — get_admin() will return: $ADMIN_ADDRESS"

# ── Verify: get_admin round-trip ──────────────────────────────────────────────
echo ""
echo "▶ Verifying get_admin() round-trip..."
STORED_ADMIN="$(stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$DEPLOYER" \
  --network "$NETWORK" \
  -- \
  get_admin 2>/dev/null || echo "verify-failed")"

if [ "$STORED_ADMIN" = "verify-failed" ]; then
  echo "  ⚠  Could not verify get_admin() — but deploy and initialize succeeded."
  echo "  ⚠  Check on Stellar Expert to confirm the contract is live."
else
  echo "  ✓ get_admin() = $STORED_ADMIN"
fi

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo "══════════════════════════════════════════════════════════════════════"
echo ""
echo "  ✅  Marketplace contract deployed and initialized on MAINNET!"
echo ""
echo "  Contract ID : $CONTRACT_ID"
echo "  XLM SAC     : $XLM_SAC_ID"
echo "  Admin       : $ADMIN_ADDRESS"
echo "  Network     : $NETWORK (Stellar Mainnet)"
echo ""
echo "══════════════════════════════════════════════════════════════════════"
echo ""
echo "  ── STEP 1: Paste these into your .env.local ──────────────────────"
echo ""
echo "  VITE_STELLAR_NETWORK=PUBLIC"
echo "  VITE_STELLAR_NETWORK_PASSPHRASE=Public Global Stellar Network ; September 2015"
echo "  VITE_STELLAR_RPC_URL=https://stellar-mainnet.g.alchemy.com/v2/<your-key>"
echo "  VITE_ACHIEVEMENT_CONTRACT_ID=CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD"
echo "  VITE_MARKETPLACE_CONTRACT_ID=$CONTRACT_ID"
echo "  VITE_MARKETPLACE_TOKEN_ID=$XLM_SAC_ID"
echo ""
echo "  ── STEP 2: Restart the dev server ────────────────────────────────"
echo ""
echo "  npm run dev"
echo ""
echo "  ── STEP 3: Register assets via Admin Dashboard ───────────────────"
echo ""
echo "  Connect Freighter (Mainnet) with admin wallet:"
echo "  $ADMIN_ADDRESS"
echo ""
echo "  Open: Marketplace → Dashboard → Admin tab"
echo "  → 'Register Asset' for each of the 12 exoplanets"
echo "  → 'Mint to address' to mint initial editions"
echo ""
echo "  ── STEP 4: Verify on Stellar Expert ──────────────────────────────"
echo ""
echo "  https://stellar.expert/explorer/public/contract/$CONTRACT_ID"
echo ""
echo "  ── STEP 5: Update the deployment record ──────────────────────────"
echo ""
echo "  contracts/marketplace/DEPLOYMENT.md"
echo ""
echo "══════════════════════════════════════════════════════════════════════"
