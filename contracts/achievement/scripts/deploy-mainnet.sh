#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════
# CosmosX Achievement Contract — MAINNET Deployment Script
# ═══════════════════════════════════════════════════════════════════════════
#
# Deploys the soulbound achievement contract to Stellar MAINNET.
# Uses REAL XLM. There is no Friendbot on Mainnet.
#
# Usage:
#   cd contracts/achievement
#   bash scripts/deploy-mainnet.sh
#
# Prerequisites:
#   1. Generate and fund a Mainnet deployer key:
#        stellar keys generate cosmosx-mainnet-deployer
#        # Note the address, send it 5–10 XLM via exchange or Freighter
#
#   2. (Optional) Set a different admin address:
#        export ACHIEVEMENT_ADMIN_ADDRESS=G...
#
#   3. Run this script.
#
# After running:
#   1. Set VITE_ACHIEVEMENT_CONTRACT_ID=<printed ID> in frontend .env.local
#   2. Set VITE_STELLAR_NETWORK=PUBLIC in frontend .env.local
#   3. Restart npm run dev

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$SCRIPT_DIR"

NETWORK="alchemy-mainnet"
DEPLOYER="${ACHIEVEMENT_DEPLOYER:-cosmosx-mainnet-deployer}"
DEPLOYER_ADDRESS="$(stellar keys address "$DEPLOYER")"
ADMIN_ADDRESS="${ACHIEVEMENT_ADMIN_ADDRESS:-$DEPLOYER_ADDRESS}"

echo "═══════════════════════════════════════════════════════════════"
echo " CosmosX Achievement — MAINNET Deploy"
echo " Deployer : $DEPLOYER ($DEPLOYER_ADDRESS)"
echo " Admin    : $ADMIN_ADDRESS"
echo " Network  : $NETWORK"
echo "═══════════════════════════════════════════════════════════════"
echo ""
echo "  ⚠️  WARNING: This deploys to MAINNET using REAL XLM."
echo "  ⚠️  Ensure the deployer key is funded before continuing."
echo ""
read -rp "Continue? [y/N] " confirm
if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
  echo "Aborted."
  exit 1
fi

# ── Step 1: Build ─────────────────────────────────────────────────────────────
echo ""
echo "▶ Building contract WASM (release)..."
stellar contract build

WASM="target/wasm32v1-none/release/achievement.wasm"
if [ ! -f "$WASM" ]; then
  WASM="$(ls target/wasm32v1-none/release/*.wasm 2>/dev/null | head -1)"
fi
if [ -z "$WASM" ] || [ ! -f "$WASM" ]; then
  echo "ERROR: WASM not found. Did the build succeed?"
  exit 1
fi
echo "  ✓ Built: $WASM"

# ── Step 2: Deploy ────────────────────────────────────────────────────────────
echo ""
echo "▶ Deploying achievement contract to $NETWORK..."
CONTRACT_ID="$(stellar contract deploy \
  --wasm "$WASM" \
  --source "$DEPLOYER" \
  --network "$NETWORK" \
  --fee 1000000)"
echo "  ✓ Contract ID: $CONTRACT_ID"

# ── Step 3: Initialise ────────────────────────────────────────────────────────
echo ""
echo "▶ Initialising contract..."
echo "    admin : $ADMIN_ADDRESS"
stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$DEPLOYER" \
  --network "$NETWORK" \
  --fee 100000 \
  -- \
  initialize \
  --admin "$ADMIN_ADDRESS"
echo "  ✓ Initialised — get_admin() → $ADMIN_ADDRESS"

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo "══════════════════════════════════════════════════════════════════════"
echo " Achievement contract deployed to MAINNET!"
echo ""
echo " Contract ID : $CONTRACT_ID"
echo " Admin       : $ADMIN_ADDRESS"
echo " Network     : $NETWORK (Stellar Mainnet)"
echo ""
echo " NEXT STEPS:"
echo "   1. Set in frontend .env.local:"
echo "        VITE_STELLAR_NETWORK=PUBLIC"
echo "        VITE_STELLAR_NETWORK_PASSPHRASE=Public Global Stellar Network ; September 2015"
echo "        VITE_STELLAR_RPC_URL=https://stellar-mainnet.g.alchemy.com/v2/<your-key>"
echo "        VITE_ACHIEVEMENT_CONTRACT_ID=$CONTRACT_ID"
echo "   2. Restart npm run dev"
echo "   3. Update contracts/achievement/DEPLOYMENT.md"
echo ""
echo " Explorer link:"
echo "   https://stellar.expert/explorer/public/contract/$CONTRACT_ID"
echo "══════════════════════════════════════════════════════════════════════"
