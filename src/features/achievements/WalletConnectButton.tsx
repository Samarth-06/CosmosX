import { useWallet } from "./useWallet";
import { Wallet, LogOut, Loader2, AlertCircle } from "lucide-react";

function shorten(address: string): string {
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

interface WalletConnectButtonProps {
  /** When true, renders a compact single-line button suitable for use inside the navbar. */
  compact?: boolean;
}

/**
 * Connect / disconnect control for a Stellar wallet.
 * Clicking "Connect Wallet" opens the SWK auth modal for wallet selection.
 *
 * Props:
 *   compact — renders a condensed version for the nav bar without an error
 *             message block (errors are shown via tooltip title attribute).
 */
export function WalletConnectButton({ compact = false }: WalletConnectButtonProps) {
  const { address, connecting, error, connect, disconnect } = useWallet();

  function handleConnectClick() {
    void connect();
  }

  if (address) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/5 px-2.5 py-1.5">
        <div
          className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0"
          style={{ boxShadow: "0 0 6px rgba(52,211,153,0.7)" }}
        />
        <span className="font-mono text-[11px] text-emerald-200 truncate max-w-[80px]" title={address}>
          {shorten(address)}
        </span>
        <button
          onClick={disconnect}
          className="flex items-center gap-1 font-mono text-[10px] text-slate-400 hover:text-white transition shrink-0 ml-1"
          title="Disconnect wallet"
        >
          <LogOut className="w-3 h-3" />
        </button>
      </div>
    );
  }

  return (
    <div className={compact ? "" : "space-y-2"}>
      <button
        onClick={handleConnectClick}
        disabled={connecting}
        title={error ?? undefined}
        className={`flex items-center justify-center gap-1.5 rounded-xl border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed font-mono font-bold uppercase tracking-wider text-slate-950 ${
          compact
            ? "border-cyan-500/40 bg-cyan-500/90 hover:bg-cyan-400 px-2.5 py-1.5 text-[10px] whitespace-nowrap"
            : "w-full border-transparent bg-cyan-500 hover:bg-cyan-400 px-4 py-2.5 text-[11px]"
        }`}
      >
        {connecting ? (
          <>
            <Loader2 className="w-3 h-3 animate-spin shrink-0" />
            {!compact && <span>Connecting…</span>}
          </>
        ) : (
          <>
            <Wallet className={compact ? "w-3 h-3 shrink-0" : "w-3.5 h-3.5 shrink-0"} />
            <span>{compact ? "Wallet" : "Connect Wallet"}</span>
          </>
        )}
      </button>

      {/* Error message — only shown in non-compact (full-page) mode */}
      {!compact && error && (
        <div className="flex items-start gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 px-2.5 py-2">
          <AlertCircle className="w-3 h-3 text-rose-400 mt-0.5 shrink-0" />
          <p className="font-mono text-[10px] text-rose-400 leading-relaxed">
            {error}
          </p>
        </div>
      )}
    </div>
  );
}
