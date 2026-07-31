/**
 * Stellar Wallets Kit configuration — the ONE place the app decides which
 * wallets it supports and which network it targets. Every other file goes
 * through this module; no component imports the kit directly.
 *
 * ── Why everything here is dynamically imported ──
 * CosmosX is a TanStack Start app (server-rendered). The wallet kit and its
 * wallet modules (e.g. `@stellar/freighter-api` behind `FreighterModule`)
 * reference browser globals and use ESM shapes that break when pulled into the
 * SSR module graph. A *static* `import ... from "@creit.tech/..."` at the top of
 * this file would load them during SSR even if we never call them — crashing
 * server render with "does not provide an export named getAddress".
 *
 * So we import the kit and modules **dynamically, inside a browser-only async
 * init** that only runs from a client event handler. Nothing wallet-related
 * ever enters the server bundle. `getWalletKit()` is therefore async and must
 * be awaited.
 *
 * ── Kit 2.5.0 API ──
 * `StellarWalletsKit` is a *static singleton class* — all methods including
 * `authModal()`, `disconnect()`, `getAddress()`, etc. are static. There is no
 * `new StellarWalletsKit(...)`. Configure via `StellarWalletsKit.init({...})`,
 * then call static methods directly on the class.
 *
 * `authModal()` opens a Preact-rendered modal UI (appended to document.body),
 * lets the user choose Freighter or xBull, sets that as the active module,
 * and resolves with `{ address: string }`.
 * On user close/cancel it rejects with `{ code: -1, message: "The user closed the modal." }`.
 */

import type { StellarWalletsKit as StellarWalletsKitType } from "@creit.tech/stellar-wallets-kit";

export type WalletKitClass = typeof StellarWalletsKitType;

/** The Freighter wallet id, resolved lazily so no static import runs at SSR. */
export const FREIGHTER_ID = "freighter";

let kitPromise: Promise<WalletKitClass> | null = null;
let currentNetworkMode: "testnet" | "mainnet" | null = null;

async function initKit(networkMode: "testnet" | "mainnet"): Promise<WalletKitClass> {
  // All wallet imports are dynamic so they stay out of the SSR bundle.
  const { StellarWalletsKit, Networks } = await import(
    "@creit.tech/stellar-wallets-kit"
  );
  const { FreighterModule } = await import(
    "@creit.tech/stellar-wallets-kit/modules/freighter"
  );
  const { xBullModule } = await import(
    "@creit.tech/stellar-wallets-kit/modules/xbull"
  );

  const envNetwork = import.meta.env.VITE_STELLAR_NETWORK;
  const isPublic = networkMode === "mainnet" || envNetwork === "PUBLIC";

  StellarWalletsKit.init({
    network: isPublic ? Networks.PUBLIC : Networks.TESTNET,
    // Freighter first (what most players/judges have); xBull as a free extra.
    modules: [new FreighterModule(), new xBullModule()],
    // Show install links for wallets that aren't detected — helps new users
    authModal: {
      showInstallLabel: true,
      hideUnsupportedWallets: false,
    },
  });

  currentNetworkMode = networkMode;
  // StellarWalletsKit is the static class — return it directly so callers can
  // invoke static methods: kit.authModal(), kit.disconnect(), etc.
  return StellarWalletsKit;
}

/**
 * Returns the configured static kit class, initializing it (and loading the
 * wallet bundles) on first use. Async because the kit is dynamically imported.
 *
 * Must be called from the browser (i.e. from a user interaction). Throws a
 * clear error if invoked during SSR.
 *
 * Usage:
 *   const kit = await getWalletKit();
 *   const { address } = await kit.authModal();
 */
export function getWalletKit(
  networkMode: "testnet" | "mainnet" = "testnet",
): Promise<WalletKitClass> {
  if (typeof window === "undefined") {
    return Promise.reject(
      new Error(
        "[stellar] Wallet kit is browser-only and cannot be used during SSR. " +
          "Call it from a client event handler (e.g. onClick), not at render/module scope.",
      ),
    );
  }
  if (!kitPromise || currentNetworkMode !== networkMode) {
    kitPromise = initKit(networkMode).catch((err) => {
      kitPromise = null;
      currentNetworkMode = null;
      throw err;
    });
  }
  return kitPromise;
}
