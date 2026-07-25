/**
 * /claim — Mainnet Achievement Claim
 *
 * A premium graduation ceremony screen for minting the CosmosX soulbound
 * Achievement NFT on Stellar Mainnet. Reuses existing wallet + mint hooks.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  ShieldCheck,
  Rocket,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Wallet,
  Award,
  Sparkles,
  Star,
  Link2,
} from "lucide-react";

import { useWallet } from "@/features/achievements/useWallet";
import { WalletConnectButton } from "@/features/achievements/WalletConnectButton";
import { useMintAchievement } from "@/features/achievements/useMintAchievement";
import {
  ACHIEVEMENT_CONTRACT_ID,
  STELLAR_NETWORK,
  explorerTxUrl,
  explorerContractUrl,
} from "@/lib/stellar/network";

import AuthGate from "@/components/AuthGate";

export const Route = createFileRoute("/claim")({
  component: ClaimProtected,
});

function ClaimProtected() {
  return (
    <AuthGate>
      <ClaimPage />
    </AuthGate>
  );
}

const NETWORK_LABEL = "Stellar Mainnet";
const IS_MAINNET = true;

// ── Status step labels ──────────────────────────────────────────────────────
const STEP_LABELS: Record<string, string> = {
  idle: "Ready to claim",
  building: "Preparing transaction…",
  signing: "Waiting for wallet approval…",
  submitting: "Broadcasting to Mainnet…",
  success: "Achievement claimed!",
  error: "Something went wrong",
};

function ClaimPage() {
  const { address, connect } = useWallet();
  const { mint, status, txHash, error, reset } = useMintAchievement("mainnet");
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; color: string }[]>([]);

  const busy = status === "building" || status === "signing" || status === "submitting";

  // Spawn celebration particles on success
  useEffect(() => {
    if (status !== "success") { setParticles([]); return; }
    const COLORS = ["#F59E0B", "#00E5FF", "#8B5CF6", "#10B981", "#F97316", "#EC4899"];
    const spawned = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 4 + Math.random() * 8,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    setParticles(spawned);
    const t = setTimeout(() => setParticles([]), 3500);
    return () => clearTimeout(t);
  }, [status]);

  return (
    <div className="relative min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4 py-12 overflow-hidden">

      {/* ── Background ──────────────────────────────────────────────────────── */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,white_0.7px,transparent_0.7px)] bg-[size:22px_22px] opacity-[0.05]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(99,102,241,0.12),transparent_70%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_100%,rgba(245,158,11,0.08),transparent_70%)]" />

      {/* ── Celebration particles ────────────────────────────────────────────── */}
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="pointer-events-none fixed rounded-full"
            style={{ width: p.size, height: p.size, background: p.color, left: `${p.x}%`, top: `${p.y}%` }}
            initial={{ opacity: 1, scale: 0, y: 0 }}
            animate={{ opacity: 0, scale: 1.5, y: -120 - Math.random() * 80 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5 + Math.random(), ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>

      {/* ── Back link ────────────────────────────────────────────────────────── */}
      <div className="absolute top-4 left-4">
        <Link
          to="/"
          className="flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground hover:text-white transition"
        >
          ← CosmosX
        </Link>
      </div>

      {/* ── Main card ────────────────────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-lg">

        {/* NFT Medal */}
        <div className="flex justify-center mb-8">
          <AnimatePresence mode="wait">
            {status === "success" ? (
              <motion.div
                key="success-medal"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 180, damping: 12 }}
                className="relative"
              >
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-full blur-2xl bg-amber-400/30 scale-150" />
                <div className="relative w-32 h-32 rounded-full flex items-center justify-center border-2 border-amber-400/60"
                  style={{ background: "radial-gradient(circle, rgba(251,191,36,0.2) 0%, rgba(245,158,11,0.05) 100%)" }}>
                  <div className="absolute inset-2 rounded-full border border-amber-400/20" />
                  <span className="text-5xl select-none">🏆</span>
                </div>
                {/* Orbiting stars */}
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <motion.div
                    key={deg}
                    className="absolute w-2 h-2 rounded-full bg-amber-400"
                    style={{
                      top: "50%",
                      left: "50%",
                      marginTop: -4,
                      marginLeft: -4,
                    }}
                    animate={{ rotate: [deg, deg + 360] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                    custom={deg}
                  >
                    <div
                      className="absolute w-full h-full rounded-full bg-amber-400"
                      style={{
                        transform: `translateX(72px)`,
                        opacity: 0.7,
                      }}
                    />
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="idle-medal"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="relative"
              >
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center border border-white/10"
                  style={{ background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(4,8,22,0.8) 100%)" }}
                >
                  {status === "error" ? (
                    <AlertTriangle className="w-10 h-10 text-rose-400" />
                  ) : busy ? (
                    <Loader2 className="w-10 h-10 text-secondary animate-spin" />
                  ) : (
                    <Award className="w-10 h-10 text-secondary/80" />
                  )}
                </div>
                {!busy && status === "idle" && (
                  <motion.div
                    className="absolute inset-0 rounded-full border border-secondary/30"
                    animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Title block */}
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-secondary/30 bg-secondary/8 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-secondary">
            <ShieldCheck className="h-3 w-3" />
            {IS_MAINNET ? "Soulbound NFT · Stellar Mainnet" : "Achievement NFT · Stellar Testnet"}
          </div>
          <AnimatePresence mode="wait">
            <motion.h1
              key={status}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="font-display text-3xl font-extrabold tracking-tight text-white mt-3"
            >
              {status === "success"
                ? "Achievement Claimed! 🎓"
                : status === "error"
                  ? "Claim Failed"
                  : "Claim Your Achievement NFT"}
            </motion.h1>
          </AnimatePresence>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mx-auto">
            {status === "success"
              ? "Your soulbound CosmosX Achievement NFT is now permanently recorded on-chain. This credential belongs to your wallet forever."
              : "Mint your permanent, non-transferable on-chain credential. One per wallet, valid forever on Stellar Mainnet."}
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-1.5 mb-8">
          {(["building", "signing", "submitting"] as const).map((s, i) => {
            const stepIndex = ["building", "signing", "submitting"].indexOf(status as any);
            const isPast = stepIndex > i || status === "success";
            const isActive = status === s;
            return (
              <div key={s} className="flex items-center gap-1.5">
                <div className={`h-1.5 w-8 rounded-full transition-all duration-500 ${
                  isPast
                    ? "bg-emerald-400"
                    : isActive
                      ? "bg-secondary animate-pulse"
                      : "bg-white/10"
                }`} />
              </div>
            );
          })}
        </div>

        {/* ── Main card body ────────────────────────────────────────────────── */}
        <div className="rounded-3xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 backdrop-blur-md overflow-hidden">

          {/* Contract info bar */}
          {ACHIEVEMENT_CONTRACT_ID && (
            <div className="border-b border-white/5 px-5 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Link2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="font-mono text-[10px] text-muted-foreground">
                  {ACHIEVEMENT_CONTRACT_ID.slice(0, 8)}…{ACHIEVEMENT_CONTRACT_ID.slice(-6)}
                </span>
              </div>
              <a
                href={explorerContractUrl(ACHIEVEMENT_CONTRACT_ID)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 font-mono text-[10px] text-indigo-400 hover:text-indigo-300 shrink-0"
              >
                Verify <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}

          <div className="p-6 space-y-5">

            {/* Step 1 — Wallet */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  address ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400" : "bg-white/5 border border-white/10 text-muted-foreground"
                }`}>
                  {address ? <CheckCircle2 className="w-3 h-3" /> : "1"}
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Connect Wallet
                </span>
                {address && (
                  <span className="ml-auto font-mono text-[10px] text-emerald-400">
                    {address.slice(0, 6)}…{address.slice(-4)}
                  </span>
                )}
              </div>
              {!address && <WalletConnectButton />}
            </div>

            {/* Divider */}
            <div className="border-t border-white/5" />

            {/* Step 2 — Claim */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                  status === "success" ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400" : "bg-white/5 border border-white/10 text-muted-foreground"
                }`}>
                  {status === "success" ? <CheckCircle2 className="w-3 h-3" /> : "2"}
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Mint Achievement NFT
                </span>
                {busy && (
                  <span className="ml-auto font-mono text-[10px] text-secondary animate-pulse">
                    {STEP_LABELS[status]}
                  </span>
                )}
              </div>

              <AnimatePresence mode="wait">

                {/* Success state */}
                {status === "success" && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4 space-y-2">
                      <div className="flex items-center gap-2 text-emerald-300">
                        <Sparkles className="h-4 w-4" />
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider">
                          On-chain proof confirmed ✓
                        </span>
                      </div>
                      {txHash && (
                        <a
                          href={explorerTxUrl(txHash)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-400 hover:text-cyan-300 underline underline-offset-2 transition"
                        >
                          View transaction on Stellar Expert
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {/* NFT "card" preview */}
                    <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-950/30 to-[#040816] p-5 relative overflow-hidden">
                      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.12),transparent_70%)]" />
                      <div className="relative flex items-start gap-4">
                        <div className="text-4xl shrink-0">🏆</div>
                        <div className="min-w-0">
                          <div className="font-mono text-[8px] uppercase tracking-widest text-amber-400/80">
                            CosmosX · {NETWORK_LABEL} · Soulbound
                          </div>
                          <h3 className="font-display text-lg font-bold text-white mt-1">
                            CosmosX Graduate
                          </h3>
                          <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                            Completed the full CosmosX curriculum. Blockchain education verified on-chain, non-transferable.
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {["Stellar", "Soroban", "NFT", "DeFi", "Consensus"].map((tag) => (
                              <span key={tag} className="rounded-full border border-amber-400/20 bg-amber-400/8 px-2 py-0.5 font-mono text-[8px] text-amber-400/80">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <Star className="h-4 w-4 text-amber-400 shrink-0 animate-pulse" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        to="/dashboard"
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-secondary/15 border border-secondary/30 py-2.5 text-xs font-semibold text-secondary hover:bg-secondary/25 transition"
                      >
                        <Rocket className="h-3.5 w-3.5" /> Dashboard
                      </Link>
                      <Link
                        to="/hub"
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-semibold text-muted-foreground hover:text-white hover:bg-white/10 transition"
                      >
                        Marketplace Hub
                      </Link>
                    </div>
                  </motion.div>
                )}

                {/* Error state */}
                {status === "error" && (
                  <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                    <div className="flex items-start gap-2 rounded-2xl border border-rose-500/25 bg-rose-500/8 px-4 py-3">
                      <AlertTriangle className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
                      <p className="font-mono text-[11px] text-rose-300 leading-relaxed">{error}</p>
                    </div>
                    <button
                      onClick={reset}
                      className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 py-2.5 text-xs font-semibold text-muted-foreground hover:text-white transition"
                    >
                      ← Try again
                    </button>
                  </motion.div>
                )}

                {/* Idle / busy state */}
                {status !== "success" && status !== "error" && (
                  <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {/* Properties preview */}
                    {!busy && address && (
                      <div className="mb-4 grid grid-cols-2 gap-2">
                        {[
                          { label: "Type", value: "Soulbound" },
                          { label: "Network", value: IS_MAINNET ? "Mainnet" : "Testnet" },
                          { label: "Supply", value: "1 / wallet" },
                          { label: "Transferable", value: "No" },
                        ].map(({ label, value }) => (
                          <div key={label} className="rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
                            <div className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">{label}</div>
                            <div className="font-display text-[12px] font-semibold text-foreground mt-0.5">{value}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      onClick={() => {
                        if (!address) {
                          void connect();
                        } else {
                          void mint(address);
                        }
                      }}
                      disabled={busy}
                      className={`w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-[13px] font-bold tracking-wide transition-all ${
                        busy
                          ? "bg-amber-400/60 text-slate-950/60 cursor-wait"
                          : !address
                            ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_25px_-4px_rgba(6,182,212,0.6)] hover:shadow-[0_0_35px_-2px_rgba(6,182,212,0.8)] cursor-pointer"
                            : "bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 shadow-[0_0_30px_-4px_rgba(251,191,36,0.6)] hover:shadow-[0_0_40px_-2px_rgba(251,191,36,0.8)] hover:scale-[1.01]"
                      }`}
                    >
                      {busy ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {STEP_LABELS[status]}
                        </>
                      ) : !address ? (
                        <>
                          <Wallet className="h-4 w-4" />
                          Connect wallet to claim
                        </>
                      ) : (
                        <>
                          <Award className="h-4 w-4" />
                          Claim Achievement NFT
                        </>
                      )}
                    </button>

                    {address && !busy && (
                      <p className="mt-3 text-center font-mono text-[9px] text-muted-foreground/60 leading-relaxed">
                        One claim per wallet address. Soulbound — cannot be transferred after minting.
                        Your wallet will prompt you to approve the transaction.
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Footer nav */}
        <div className="mt-6 flex justify-center gap-5 text-[10px] font-mono text-muted-foreground/60">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <Link to="/dashboard" className="hover:text-white transition">Dashboard</Link>
          <Link to="/hub" className="hover:text-white transition">Marketplace Hub</Link>
          {ACHIEVEMENT_CONTRACT_ID && (
            <a
              href={explorerContractUrl(ACHIEVEMENT_CONTRACT_ID)}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white transition flex items-center gap-1"
            >
              Contract <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
