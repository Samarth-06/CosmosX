import { useState, useCallback } from "react";
import { contract, rpc as StellarRpc } from "@stellar/stellar-sdk";
import { getWalletKit } from "@/lib/stellar/walletKit";
import { saveAchievementProof, type AchievementKind } from "./proof-store";
import {
  STELLAR_NETWORK_PASSPHRASE,
  STELLAR_RPC_URL,
  ACHIEVEMENT_CONTRACT_ID,
  STELLAR_NETWORK,
} from "@/lib/stellar/network";

/** Human-readable network label for user-facing error messages. */
const NETWORK_LABEL = STELLAR_NETWORK === "PUBLIC" ? "Mainnet" : "Testnet";

/**
 * Typed view of our Achievement contract's client. `contract.Client.from()`
 * builds the methods dynamically from the on-chain spec at runtime, so the
 * base `Client` type doesn't statically know them — we describe the two
 * methods we call here and cast to this interface. Each returns an
 * `AssembledTransaction<T>` whose `.result` holds the decoded return value.
 */
interface AchievementClient extends contract.Client {
  mint: (
    args: { to: string },
    options?: { timeoutInSeconds?: number; fee?: string },
  ) => Promise<contract.AssembledTransaction<null>>;
  has_achievement: (
    args: { who: string },
    options?: { timeoutInSeconds?: number; fee?: string },
  ) => Promise<contract.AssembledTransaction<boolean>>;
}

/**
 * The mint action's lifecycle. Every state maps to distinct, visible UI text —
 * there is never a silent/stuck state.
 *   idle       → nothing happening yet
 *   building   → simulating + assembling the transaction against RPC
 *   signing    → waiting for the player to approve in their wallet (Freighter)
 *   submitting → broadcast to Mainnet, polling for final ledger inclusion
 *   success    → confirmed on-ledger; txHash available
 *   error      → anything failed; error message available
 */
export type MintStatus =
  | "idle"
  | "building"
  | "signing"
  | "submitting"
  | "success"
  | "error";

/** How long to wait for RPC calls before giving up. */
const RPC_TIMEOUT_SECONDS = 120;

/**
 * Retry a promise-returning fn up to `attempts` times with `delayMs` backoff.
 * The first attempt fires immediately; subsequent ones wait `delayMs` each.
 */
async function withRetry<T>(
  fn: () => Promise<T>,
  attempts: number,
  delayMs: number,
  label: string,
): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    if (i > 0) {
      console.warn(`[mint] ${label} retry ${i}/${attempts - 1}`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = (err instanceof Error ? err.message : String(err ?? "")).toLowerCase();
      // Don't retry user-facing errors (rejected signature, already minted…).
      if (
        msg.includes("user rejected") ||
        msg.includes("rejected") ||
        msg.includes("denied") ||
        msg.includes("already")
      ) {
        throw err;
      }
    }
  }
  throw lastErr;
}

/**
 * Build and return a contract.Client connected to the Achievement contract.
 * Extracted so we can retry independently of the mint call.
 */
async function buildClient(playerAddress: string, kind: AchievementKind = "mercury"): Promise<AchievementClient> {
  const isMainnet = kind === "mainnet";
  const kit = await getWalletKit(isMainnet ? "mainnet" : "testnet");

  const targetContractId = isMainnet
    ? ((import.meta.env.VITE_MAINNET_ACHIEVEMENT_CONTRACT_ID as string) || ACHIEVEMENT_CONTRACT_ID)
    : ACHIEVEMENT_CONTRACT_ID;

  const targetPassphrase = isMainnet
    ? ((import.meta.env.VITE_MAINNET_STELLAR_NETWORK_PASSPHRASE as string) || "Public Global Stellar Network ; September 2015")
    : STELLAR_NETWORK_PASSPHRASE;

  const primaryRpc = isMainnet
    ? ((import.meta.env.VITE_MAINNET_STELLAR_RPC_URL as string) || "https://soroban-rpc.mainnet.stellar.org")
    : STELLAR_RPC_URL;

  const rpcCandidates = isMainnet
    ? [primaryRpc, "https://mainnet.soroban.stellar.org"].filter(Boolean)
    : [primaryRpc, "https://soroban-testnet.stellar.org"].filter(Boolean);

  let lastErr: unknown;
  for (const rpcUrl of rpcCandidates) {
    try {
      return (await contract.Client.from({
        contractId: targetContractId,
        networkPassphrase: targetPassphrase,
        rpcUrl,
        publicKey: playerAddress,
        signTransaction: (xdr, opts) =>
          kit.signTransaction(xdr, {
            address: playerAddress,
            networkPassphrase: targetPassphrase,
            ...opts,
          }),
        signAuthEntry: (authEntry, opts) =>
          kit.signAuthEntry(authEntry, {
            address: playerAddress,
            networkPassphrase: targetPassphrase,
            ...opts,
          }),
      })) as AchievementClient;
    } catch (err) {
      console.warn(`[mint] RPC ${rpcUrl} failed Client.from, trying next candidate...`, err);
      lastErr = err;
    }
  }
  throw lastErr;
}

/**
 * Drives the on-chain achievement mint from the player's connected wallet.
 *
 * @param kind - Which achievement storage slot to use.
 *   "mercury" (default) = Testnet claim on the Mercury completion screen.
 *   "mainnet" = soulbound Achievement NFT from /claim.
 */
export function useMintAchievement(kind: AchievementKind = "mercury") {
  const [status, setStatus] = useState<MintStatus>("idle");
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setStatus("idle");
    setTxHash(null);
    setError(null);
  }, []);

  const mint = useCallback(async (playerAddress: string) => {
    setError(null);
    setTxHash(null);

    const isMainnet = kind === "mainnet";
    const targetContractId = isMainnet
      ? ((import.meta.env.VITE_MAINNET_ACHIEVEMENT_CONTRACT_ID as string) || ACHIEVEMENT_CONTRACT_ID)
      : ACHIEVEMENT_CONTRACT_ID;

    if (!targetContractId) {
      setError(
        "No contract configured. Set VITE_ACHIEVEMENT_CONTRACT_ID in .env.local.",
      );
      setStatus("error");
      return;
    }

    try {
      setStatus("building");

      // Step 1 — Build the client (fetches WASM spec from RPC).
      // Retry up to 3 times with 3 s backoff — Mainnet RPC can be slow.
      const client = await withRetry(
        () => buildClient(playerAddress, kind),
        3,
        3000,
        "Client.from",
      );

      // Step 2 — Preflight: has this wallet already claimed?
      // Retry once in case of a transient RPC hiccup.
      let alreadyClaimed = false;
      try {
        const check = await withRetry(
          () => client.has_achievement({ who: playerAddress }, { timeoutInSeconds: RPC_TIMEOUT_SECONDS }),
          2,
          2000,
          "has_achievement",
        );
        alreadyClaimed = check.result === true;
      } catch {
        // If the check itself fails, continue and let the contract reject it.
        console.warn("[mint] has_achievement check failed — proceeding anyway");
      }

      if (alreadyClaimed) {
        setError(
          "This wallet has already claimed the CosmosX Achievement NFT. Each wallet can only hold one.",
        );
        setStatus("error");
        return;
      }

      // Step 3 — Assemble + simulate the mint transaction.
      const tx = await withRetry(
        () => client.mint({ to: playerAddress }, { timeoutInSeconds: RPC_TIMEOUT_SECONDS }),
        2,
        2000,
        "mint.assemble",
      );

      // Step 4 — Sign (wallet popup) → submit → poll to finality.
      setStatus("signing");
      const sent = await tx.signAndSend({
        watcher: {
          onSubmitted: () => setStatus("submitting"),
        },
      });

      const hash = sent.sendTransactionResponse?.hash ?? null;
      setTxHash(hash);

      // Step 5 — Verify final status.
      // If the SDK says SUCCESS or we have a hash, treat as success.
      const finalStatus = sent.getTransactionResponse?.status;
      if (finalStatus && finalStatus !== "SUCCESS") {
        // Double-check via a direct RPC poll before declaring failure.
        if (hash) {
          try {
            const activeRpc = isMainnet
              ? ((import.meta.env.VITE_MAINNET_STELLAR_RPC_URL as string) || "https://soroban-rpc.mainnet.stellar.org")
              : STELLAR_RPC_URL;
            const server = new StellarRpc.Server(activeRpc, {
              allowHttp: activeRpc.startsWith("http://"),
            });
            const pollResult = await server.getTransaction(hash);
            if ((pollResult as { status?: string }).status === "SUCCESS") {
              // The tx actually landed — treat as success.
            } else {
              setError(
                `Transaction did not succeed on-ledger (status: ${finalStatus}).`,
              );
              setStatus("error");
              return;
            }
          } catch {
            setError(
              `Transaction did not succeed on-ledger (status: ${finalStatus}).`,
            );
            setStatus("error");
            return;
          }
        } else {
          setError(
            `Transaction did not succeed on-ledger (status: ${finalStatus}).`,
          );
          setStatus("error");
          return;
        }
      }

      // Step 6 — Persist the proof so it survives navigation.
      if (hash) {
        saveAchievementProof(
          { address: playerAddress, txHash: hash, claimedAt: new Date().toISOString(), kind },
          kind,
        );
      }

      setStatus("success");
    } catch (err) {
      console.error("[mint] failed:", err);
      setError(friendlyError(err, kind));
      setStatus("error");
    }
  }, [kind]);

  return { mint, status, txHash, error, reset };
}

/**
 * Turn raw SDK/wallet errors into player-readable messages for the common
 * failure modes, while never hiding the real error (it's always console.error'd
 * above for debugging).
 */
function friendlyError(err: unknown, kind: AchievementKind = "mercury"): string {
  const isMainnet = kind === "mainnet";
  const label = isMainnet ? "Stellar Mainnet" : (STELLAR_NETWORK === "PUBLIC" ? "Stellar Mainnet" : "Stellar Testnet");
  const msg = (err instanceof Error ? err.message : String(err ?? "")).trim();
  const lower = msg.toLowerCase();

  if (
    lower.includes("user rejected") ||
    lower.includes("rejected by user") ||
    lower.includes("denied") ||
    lower.includes("declined")
  ) {
    return "You declined the signature in your wallet. Nothing was claimed — press Claim to try again.";
  }
  if (lower.includes("not installed") || lower.includes("no wallet")) {
    return "No wallet detected. Install the Freighter extension and reconnect.";
  }
  if (lower.includes("already minted") || lower.includes("already claimed")) {
    return "This wallet has already claimed the CosmosX Achievement NFT.";
  }
  if (lower.includes("contract not initialized") || lower.includes("not found")) {
    return `The achievement contract wasn't found on ${label} — check VITE_ACHIEVEMENT_CONTRACT_ID in .env.local.`;
  }
  if (lower.includes("simulation") || lower.includes("failed to simulate")) {
    return `Transaction simulation failed on ${label}. Your account may not have enough XLM for fees, or the contract may have changed. Check that your wallet is funded.`;
  }
  if (
    lower.includes("timeout") ||
    lower.includes("timed out") ||
    lower.includes("econnreset") ||
    lower.includes("econnrefused") ||
    lower.includes("network") ||
    lower.includes("fetch") ||
    lower.includes("socket")
  ) {
    return `The ${label} RPC is slow to respond. The transaction may have submitted anyway — check your wallet or Stellar Expert before retrying.`;
  }
  return msg || `Mint failed. Open the browser console for details.`;
}
