# Deployment Record — Achievement Contract

> Testnet resets periodically and wipes deployed contracts. When that happens,
> re-run `scripts/deploy-testnet.sh` and update the values below **and** the
> frontend `.env.local` (`VITE_ACHIEVEMENT_CONTRACT_ID`) with the new contract ID.

---

## ✅ Current MAINNET deployment (LIVE)

| Field | Value |
|---|---|
| **Contract ID** | `CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD` |
| **Network** | Mainnet (`Public Global Stellar Network ; September 2015`) |
| **RPC** | Alchemy (`alchemy-mainnet` alias) |
| **Deployed** | 2026-07-25 |
| **Status** | ✅ Both WASM upload and contract deployment transactions confirmed |

### Mainnet explorer link

- Contract: https://stellar.expert/explorer/public/contract/CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD

### Mainnet verification

- `get_admin` → returns deployer address ✅
- `initialize()` → called once, cannot be called again ✅
- `mint(to)` → requires `to.require_auth()` (player signs their own claim) ✅
- `has_achievement(who)` → view call, no wallet needed ✅

### Mainnet frontend env

```env
VITE_STELLAR_NETWORK=PUBLIC
VITE_STELLAR_NETWORK_PASSPHRASE=Public Global Stellar Network ; September 2015
VITE_STELLAR_RPC_URL=https://stellar-mainnet.g.alchemy.com/v2/<key>
VITE_ACHIEVEMENT_CONTRACT_ID=CBDLP5GWHU2OCN7LAEZAI7NBKRNLDXEXON4MIC4PYW5CG5WUBJXTMXWD
```

### Mainnet redeploy (if ever needed)

```bash
cd contracts/achievement
bash scripts/deploy-mainnet.sh
```

Then update this file and `.env.local` with the new contract ID.

---

## Testnet deployment record

| Field | Value |
|---|---|
| **Contract ID** | `CAOVKUPD2VVWH7DFIRV57WBG6SRXXHIMUDCSWDNAL3SGCPE2GZEWVK3W` |
| **Network** | Testnet (`Test SDF Network ; September 2015`) |
| **Admin (deployer)** | `GBHR2KCAVJGIWODEELTY2YMDAOTUT5PNW363GJU5FXIS4A5DYQ3SLYFG` (`cosmosx-admin`) |
| **Wasm hash** | `e74caa0c10e3e8af2f977691e7560d1b6ef700a7df390f610ecb23b60738e5a6` |
| **Deployed** | 2026-07-17 (redeploy rehearsal) |

> Note: Testnet contracts may be wiped when Testnet resets. Re-run
> `scripts/deploy-testnet.sh` and update `.env.local` if the Testnet contract
> stops responding.

### Testnet explorer link

- Contract: https://stellar.expert/explorer/testnet/contract/CAOVKUPD2VVWH7DFIRV57WBG6SRXXHIMUDCSWDNAL3SGCPE2GZEWVK3W

### Testnet redeploy in one command

```bash
cd contracts/achievement
bash scripts/deploy-testnet.sh
```
