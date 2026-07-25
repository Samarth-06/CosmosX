#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════
# CosmosX Achievement Contract — Testnet Deployment Script
# ═══════════════════════════════════════════════════════════════════════════
#
# Deploys the soulbound achievement contract to Stellar Testnet.
#
# Usage:
#   cd contracts/achievement
#   bash scripts/deploy-testnet.sh
#
# Prerequisites:
#   • stellar CLI on PATH
#   • A funded Testnet CLI key (default: cosmosx-admin)
#       stellar keys generate cosmosx-admin --network testnet --fund
#
# After running:
#   1. Set VITE_ACHIEVEMENT_CONTRACT_ID=<printed ID> in frontend .env.local
#   2. Restart npm run dev

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$SCRIPT_DIR"

NETWORK="testnet"
DEPLOYER="${ACHIEVEMENT_DEPLOYER:-cosmosx-admin}"
DEPLOYER_ADDRESS="$(stellar keys address "$DEPLOYER")"

echo "═══════════════════════════════════════════════════════════════"
echo " CosmosX Achievement — Testnet Deploy"
echo " Deployer : $DEPLOYER ($DEPLOYER_ADDRESS)"
echo " Network  : $NETWORK"
echo "═══════════════════════════════════════════════════════════════"

# ── Step 1: Build ─────────────────────────────────────────────────────────────
echo ""
echo "▶ Building contract WASM..."
stellar contract build

WASM="target/wasm32v1-none/release/achievement.wasm"
if [ ! -f "$WASM" ]; then
  # Try alternate name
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
  --network "$NETWORK")"
echo "  ✓ Contract ID: $CONTRACT_ID"

# ── Step 3: Initialise ────────────────────────────────────────────────────────
echo ""
echo "▶ Initialising contract (admin = deployer)..."
stellar contract invoke \
  --id "$CONTRACT_ID" \
  --source "$DEPLOYER" \
  --network "$NETWORK" \
  -- \
  initialize \
  --admin "$DEPLOYER_ADDRESS"
echo "  ✓ Initialised — get_admin() → $DEPLOYER_ADDRESS"

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo "══════════════════════════════════════════════════════════════════════"
echo " Achievement contract deployed!"
echo ""
echo " Contract ID : $CONTRACT_ID"
echo " Admin       : $DEPLOYER_ADDRESS"
echo " Network     : $NETWORK"
echo ""
echo " NEXT STEPS:"
echo "   1. Set in frontend .env.local:"
echo "        VITE_ACHIEVEMENT_CONTRACT_ID=$CONTRACT_ID"
echo "   2. Restart npm run dev"
echo "   3. Update contracts/achievement/DEPLOYMENT.md"
echo ""
echo " Explorer link:"
echo "   https://stellar.expert/explorer/testnet/contract/$CONTRACT_ID"
echo "══════════════════════════════════════════════════════════════════════"
