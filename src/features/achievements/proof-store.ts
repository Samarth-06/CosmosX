/**
 * Persists records of the player's on-chain achievement claims so their
 * "proof" survives navigating away from the completion screen.
 *
 * Two achievement types:
 *  - "mercury" — Testnet claim on the Mercury completion screen
 *  - "mainnet" — Mainnet soulbound Achievement NFT from /claim
 *
 * localStorage-only, matching the rest of CosmosX's client-side state model.
 * SSR-guarded throughout.
 */

export type AchievementKind = "mercury" | "mainnet";

export interface AchievementProof {
  /** The wallet address that claimed. */
  address: string;
  /** The mint transaction hash (proof on Stellar Expert). */
  txHash: string;
  /** ISO timestamp of when it was claimed (for display). */
  claimedAt: string;
  /** Which achievement this proof belongs to. Defaults to "mercury" for compat. */
  kind?: AchievementKind;
}

// ── Storage keys ─────────────────────────────────────────────────────────────
const MERCURY_KEY = "cosmosx-achievement-proof";        // legacy key (mercury)
const MAINNET_KEY = "cosmosx-achievement-proof-mainnet"; // mainnet soulbound NFT

// ── Save ──────────────────────────────────────────────────────────────────────

export function saveAchievementProof(
  proof: AchievementProof,
  kind: AchievementKind = "mercury",
): void {
  if (typeof window === "undefined") return;
  const key = kind === "mainnet" ? MAINNET_KEY : MERCURY_KEY;
  try {
    window.localStorage.setItem(key, JSON.stringify({ ...proof, kind }));
  } catch {
    // Storage full/blocked — proof persistence is best-effort, not critical.
  }
}

// ── Read ──────────────────────────────────────────────────────────────────────

export function getAchievementProof(
  kind: AchievementKind = "mercury",
): AchievementProof | null {
  if (typeof window === "undefined") return null;
  const key = kind === "mainnet" ? MAINNET_KEY : MERCURY_KEY;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AchievementProof;
    if (parsed && parsed.address && parsed.txHash) return parsed;
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns all claimed achievements across both kinds.
 * Used by the Marketplace Hub to show the full achievement wall.
 */
export function getAllAchievementProofs(): AchievementProof[] {
  return (["mercury", "mainnet"] as AchievementKind[])
    .map((k) => getAchievementProof(k))
    .filter((p): p is AchievementProof => p !== null);
}

// ── Clear ─────────────────────────────────────────────────────────────────────

export function clearAchievementProof(kind: AchievementKind = "mercury"): void {
  if (typeof window === "undefined") return;
  const key = kind === "mainnet" ? MAINNET_KEY : MERCURY_KEY;
  window.localStorage.removeItem(key);
}
