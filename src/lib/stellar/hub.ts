/**
 * Marketplace Hub configuration.
 *
 * CosmosX is an education platform. On Mainnet we never call the Marketplace
 * contract from the UI; instead we redirect users to an external Stellar NFT
 * marketplace. This module centralises the Hub's external links so they can
 * be configured per environment without code changes.
 *
 * Defaults are sensible: Stellar.Expert for explorer links, and a curated
 * set of well-known external Stellar NFT marketplaces for the Trade action.
 * The Trade action prefers a direct collection URL when configured; if not
 * available, it falls back to the marketplace homepage.
 */

const STELLAR_EXPERT_DEFAULT =
  "https://stellar.expert/explorer/public";

/** Base URL of the configured external marketplace (Trade action target). */
export const EXTERNAL_MARKETPLACE_URL: string =
  (import.meta.env.VITE_EXTERNAL_MARKETPLACE_URL as string) ??
  "https://stellarx.com";

/**
 * Optional collection page on the external marketplace. When set, "View
 * Collection" and per-asset "Trade" actions will prefer this URL.
 * If unset, "View Collection" falls back to the marketplace homepage.
 */
export const EXTERNAL_COLLECTION_URL: string =
  (import.meta.env.VITE_EXTERNAL_COLLECTION_URL as string) ?? "";

/**
 * Optional override for the Stellar Expert base URL. Defaults follow the
 * configured network (Testnet → testnet, Mainnet → public). Set only if you
 * need to point at a mirror or alternate explorer.
 */
export const EXPLORER_BASE_URL: string =
  (import.meta.env.VITE_EXPLORER_BASE_URL as string) ??
  (import.meta.env.VITE_STELLAR_NETWORK === "PUBLIC"
    ? STELLAR_EXPERT_DEFAULT
    : "https://stellar.expert/explorer/testnet");

/**
 * Build a URL the user can open to trade a specific asset on the external
 * marketplace. If the external marketplace has a direct per-asset link
 * template, callers can extend this; otherwise we route to the collection
 * page or the marketplace homepage.
 */
export function externalTradeUrl(assetId?: string): string {
  // No per-asset deep link is known — fall back to the collection page when
  // configured, otherwise the marketplace homepage. This is by design: we
  // do not pretend to host listings.
  if (EXTERNAL_COLLECTION_URL) return EXTERNAL_COLLECTION_URL;
  return EXTERNAL_MARKETPLACE_URL;
}

/** URL to the external marketplace's collection page (or homepage fallback). */
export function externalCollectionUrl(): string {
  return EXTERNAL_COLLECTION_URL || EXTERNAL_MARKETPLACE_URL;
}

/** URL to the in-app Marketplace Guide (used as a fallback in the Hub). */
export const MARKETPLACE_GUIDE_URL = "/docs";
