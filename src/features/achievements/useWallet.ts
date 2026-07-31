import { useSyncExternalStore, useCallback } from "react";
import { getWalletKit } from "@/lib/stellar/walletKit";

const STORAGE_KEY = "cosmosx-wallet-address";

/**
 * Wallet connection is app-wide state, not per-component: the connect button
 * and the mint button must agree on "who is connected." So the source of truth
 * lives in this module-level store, and every `useWallet()` caller subscribes
 * to it via `useSyncExternalStore`. Connect in one place, and every consumer
 * re-renders with the new address.
 *
 * Written against Stellar Wallets Kit 2.5.0: StellarWalletsKit is a static
 * singleton class. All methods (authModal, disconnect, getAddress, etc.) are
 * static. The `authModal()` call opens a Preact-rendered modal in the DOM,
 * lets the user pick a wallet, and resolves with `{ address }`.
 *
 * Fix: SWK rejects the authModal promise with `{ code: -1, message: "The user
 * closed the modal." }` — a plain object, NOT an Error instance. The previous
 * `isUserCancel` check used `err instanceof Error ? err.message : String(err)`,
 * which produced "[object Object]" for plain-object rejections, causing the
 * cancel event to appear as a hard error. Fixed with structured error parsing.
 */

interface WalletState {
  address: string | null;
  connecting: boolean;
  error: string | null;
}

let state: WalletState = {
  // Lazily seed from localStorage so a session survives page navigation
  // without re-prompting. Guarded for SSR.
  address:
    typeof window !== "undefined"
      ? window.localStorage.getItem(STORAGE_KEY)
      : null,
  connecting: false,
  error: null,
};

const listeners = new Set<() => void>();

function setState(patch: Partial<WalletState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): WalletState {
  return state;
}

// SSR renders with a stable "disconnected" snapshot (never reads localStorage).
const SERVER_SNAPSHOT: WalletState = {
  address: null,
  connecting: false,
  error: null,
};
function getServerSnapshot(): WalletState {
  return SERVER_SNAPSHOT;
}

async function connect(): Promise<void> {
  setState({ error: null, connecting: true });
  try {
    const kit = await getWalletKit();

    // authModal opens the SWK Preact modal, lets the user pick a wallet,
    // sets it as the active module, and returns { address }.
    const authResult = await kit.authModal();
    let address = authResult?.address;

    if (!address) {
      // Some wallet modules may not return an address directly from authModal.
      // Attempt the kit APIs that are supposed to fetch the active address.
      try {
        address = (await kit.getAddress())?.address;
      } catch {
        // ignore and fall back further
      }
      if (!address) {
        try {
          address = (await kit.fetchAddress())?.address;
        } catch {
          // ignore and fail below if still missing
        }
      }
    }

    if (!address) {
      throw new Error(
        "Could not connect wallet. No address was returned from the wallet provider.",
      );
    }

    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, address);
    }
    setState({ address, connecting: false });
  } catch (err) {
    // SWK rejects authModal with { code: -1, message: "The user closed the modal." }
    // (a plain object, not an Error instance) when the user dismisses.
    // We must check both Error instances and plain objects.
    if (isUserCancel(err)) {
      setState({ connecting: false });
    } else {
      const errorMessage = getErrorMessage(err);
      setState({
        connecting: false,
        error: errorMessage,
      });
    }
  }
}

async function disconnect(): Promise<void> {
  try {
    const kit = await getWalletKit();
    await kit.disconnect();
  } catch {
    // Best-effort; clearing local state below is what actually matters.
  }
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  setState({ address: null, error: null });
}

export function useWallet() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return {
    address: snapshot.address,
    connecting: snapshot.connecting,
    error: snapshot.error,
    connect: useCallback(connect, []),
    disconnect: useCallback(disconnect, []),
  };
}

/**
 * Extracts a human-readable message from any thrown value.
 * SWK rejects with plain objects like { code: number, message: string }.
 */
function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (
    err !== null &&
    typeof err === "object" &&
    "message" in err &&
    typeof (err as { message: unknown }).message === "string"
  ) {
    return (err as { message: string }).message;
  }
  return "Failed to connect wallet. Make sure Freighter or xBull is installed.";
}

/**
 * Returns true if the error represents the user voluntarily closing/cancelling
 * the wallet modal — not a real failure that needs an error message.
 *
 * SWK 2.5 rejects with: { code: -1, message: "The user closed the modal." }
 * Some wallet extensions may reject with Error instances containing similar text.
 */
function isUserCancel(err: unknown): boolean {
  // Handle SWK's plain-object rejection: { code: -1, message: "..." }
  if (err !== null && typeof err === "object" && "code" in err) {
    const code = (err as { code: unknown }).code;
    if (code === -1) return true;
  }

  // Handle Error instances with cancel-like messages
  const msg = getErrorMessage(err).toLowerCase();
  return (
    msg.includes("closed") ||
    msg.includes("cancel") ||
    msg.includes("dismiss") ||
    msg.includes("rejected") ||
    msg.includes("no wallet selected") ||
    msg.includes("user closed")
  );
}
