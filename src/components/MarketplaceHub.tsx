/**
 * MarketplaceHub — read-only Mainnet integration hub at /hub.
 *
 * Three sections:
 *  1. Your Achievements — all on-chain proofs (Mercury Testnet + Mainnet NFT).
 *  2. Wanna trade on Mainnet? — external marketplace link.
 *  3. Mainnet Assets — read-only catalog of published exoplanet assets.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  ExternalLink,
  Globe,
  ArrowUpRight,
  Sparkles,
  Copy,
  Check,
  Rocket,
  Compass,
  Package,
  Award,
  Zap,
  Star,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import {
  ACHIEVEMENT_CONTRACT_ID,
  STELLAR_NETWORK,
  explorerContractUrl,
  explorerTxUrl,
} from "@/lib/stellar/network";
import {
  EXTERNAL_MARKETPLACE_URL,
  EXTERNAL_COLLECTION_URL,
  externalCollectionUrl,
} from "@/lib/stellar/hub";
import {
  getAllAchievementProofs,
  type AchievementProof,
} from "@/features/achievements/proof-store";
import { EXOPLANETS_DATA } from "@/lib/exoplanets-data";

const NETWORK_LABEL = STELLAR_NETWORK === "PUBLIC" ? "Stellar Mainnet" : "Stellar Testnet";

const RARITY_COLORS: Record<string, string> = {
  Legendary: "text-amber-400 border-amber-400/30 bg-amber-400/8",
  Epic: "text-purple-400 border-purple-400/30 bg-purple-400/8",
  Rare: "text-cyan-400 border-cyan-400/30 bg-cyan-400/8",
  Uncommon: "text-emerald-400 border-emerald-400/30 bg-emerald-400/8",
  Common: "text-slate-400 border-slate-400/30 bg-slate-400/8",
};

// Metadata for each achievement kind
const ACHIEVEMENT_META: Record<
  string,
  { label: string; emoji: string; description: string; color: string; borderColor: string; badgeLabel: string }
> = {
  mercury: {
    label: "Mercury Graduate",
    emoji: "🪐",
    description: "Completed the full Mercury blockchain curriculum on Stellar Testnet. On-chain proof of blockchain education.",
    color: "text-cyan-300",
    borderColor: "border-cyan-400/25",
    badgeLabel: "Testnet · Mercury",
  },
  mainnet: {
    label: "CosmosX Graduate",
    emoji: "🏆",
    description: "Minted the soulbound CosmosX Achievement NFT on Stellar Mainnet. Permanent, non-transferable on-chain credential.",
    color: "text-amber-300",
    borderColor: "border-amber-400/25",
    badgeLabel: "Mainnet · Soulbound",
  },
};

function shorten(s: string, h = 8, t = 6): string {
  return s.length > h + t ? `${s.slice(0, h)}…${s.slice(-t)}` : s;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  } catch {
    return iso;
  }
}

export default function MarketplaceHub() {
  const [proofs, setProofs] = useState<AchievementProof[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    setProofs(getAllAchievementProofs());
  }, []);

  const handleCopy = async (value: string, id: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  const tradeUrl = EXTERNAL_COLLECTION_URL || EXTERNAL_MARKETPLACE_URL;
  const explorerNet = STELLAR_NETWORK === "PUBLIC" ? "public" : "testnet";

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col overflow-x-hidden pb-16">
      {/* Starfield */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,white_0.7px,transparent_0.7px)] bg-[size:22px_22px] opacity-[0.06] z-0" />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-br from-indigo-950/5 via-transparent to-cyan-950/5 z-0" />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-white/8 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-display text-base font-extrabold tracking-tight text-white">
              Cosmos<span className="text-secondary">X</span>
            </Link>
            <span className="text-white/20">/</span>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Package className="h-3.5 w-3.5" /> Marketplace Hub
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/marketplace"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[10px] font-mono text-muted-foreground hover:text-white hover:bg-white/10 transition"
            >
              ← Testnet Sandbox
            </Link>
            <span className="rounded-full border border-secondary/30 bg-secondary/5 px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-widest text-secondary">
              {NETWORK_LABEL}
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 space-y-12">

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 1 — Your Achievements
        ══════════════════════════════════════════════════════════════════ */}
        <motion.section
          id="achievements"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <SectionHeader
            icon={<Sparkles className="h-4 w-4 text-amber-400" />}
            title="Your Achievements"
            subtitle="Your on-chain proofs of CosmosX completion — verified on Stellar, non-transferable."
          />

          {proofs.length === 0 ? (
            /* ── No achievements yet ── */
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Mercury empty card */}
              <EmptyAchievementCard
                emoji="🪐"
                label="Mercury Graduate"
                description="Complete the Mercury curriculum to mint your Testnet achievement."
                badgeLabel="Testnet · Mercury"
                borderColor="border-cyan-400/15"
                cta={{ href: "/planets/mercury?dev=complete", label: "Claim Testnet Achievement" }}
              />
              {/* Mainnet empty card */}
              <EmptyAchievementCard
                emoji="🏆"
                label="CosmosX Graduate"
                description="Mint the soulbound Mainnet NFT to claim your permanent on-chain credential."
                badgeLabel="Mainnet · Soulbound"
                borderColor="border-amber-400/15"
                cta={{ href: "/claim", label: "Claim Mainnet NFT" }}
              />
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {/* Claimed achievements */}
              {proofs.map((proof) => {
                const kind = proof.kind ?? "mercury";
                const meta = ACHIEVEMENT_META[kind] ?? ACHIEVEMENT_META.mercury;
                const txUrl = explorerTxUrl(proof.txHash);
                const copyId = `tx-${kind}`;
                return (
                  <motion.div
                    key={kind}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`rounded-2xl border ${meta.borderColor} bg-white/[0.02] p-5`}
                    style={{
                      background: kind === "mainnet"
                        ? "linear-gradient(135deg, rgba(245,158,11,0.06) 0%, rgba(4,8,22,0.7) 100%)"
                        : "linear-gradient(135deg, rgba(0,229,255,0.05) 0%, rgba(4,8,22,0.7) 100%)",
                    }}
                  >
                    <div className="flex items-start gap-4">
                      {/* Medal */}
                      <div className="text-4xl shrink-0 mt-0.5">{meta.emoji}</div>
                      <div className="flex-1 min-w-0 space-y-2">
                        {/* Title + badge */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`font-display text-base font-bold ${meta.color}`}>
                            {meta.label}
                          </span>
                          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-muted-foreground">
                            {meta.badgeLabel}
                          </span>
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {meta.description}
                        </p>

                        {/* Claim info row */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] font-mono text-muted-foreground">
                          <span>Claimed: {formatDate(proof.claimedAt)}</span>
                          <span className="hidden sm:block text-white/10">|</span>
                          <span className="truncate max-w-[160px]" title={proof.address}>
                            Wallet: {shorten(proof.address)}
                          </span>
                        </div>

                        {/* Tx hash row */}
                        <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
                          <span className="font-mono text-[10px] text-emerald-400 truncate flex-1" title={proof.txHash}>
                            {shorten(proof.txHash, 12, 8)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(proof.txHash, copyId)}
                            className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-muted-foreground hover:bg-white/10 transition shrink-0"
                          >
                            {copied === copyId ? (
                              <><Check className="h-3 w-3 text-emerald-400" /> Copied</>
                            ) : (
                              <><Copy className="h-3 w-3" /> Copy</>
                            )}
                          </button>
                          <a
                            href={txUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 font-mono text-[10px] text-indigo-400 hover:text-indigo-300 shrink-0"
                          >
                            Explorer <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Prompt for missing achievements */}
              {!proofs.find((p) => (p.kind ?? "mercury") === "mercury") && (
                <div className="rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.02] px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold text-cyan-300">🪐 Mercury Achievement not yet claimed</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Complete Mercury and mint your Testnet proof.</p>
                  </div>
                  <a
                    href="/planets/mercury?dev=complete"
                    className="shrink-0 flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-400/20 transition"
                  >
                    <Rocket className="h-3.5 w-3.5" /> Claim
                  </a>
                </div>
              )}
              {!proofs.find((p) => p.kind === "mainnet") && (
                <div className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.02] px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold text-amber-300">🏆 Mainnet NFT not yet claimed</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">Mint your permanent soulbound Achievement NFT on Mainnet.</p>
                  </div>
                  <Link
                    to="/claim"
                    className="shrink-0 flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[11px] font-semibold text-amber-300 hover:bg-amber-400/20 transition"
                  >
                    <Star className="h-3.5 w-3.5" /> Claim NFT
                  </Link>
                </div>
              )}

              {/* Achievement contract link */}
              {ACHIEVEMENT_CONTRACT_ID && (
                <div className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/[0.02] px-4 py-3">
                  <div className="font-mono text-[10px] text-muted-foreground">
                    Achievement Contract: {shorten(ACHIEVEMENT_CONTRACT_ID)}
                  </div>
                  <a
                    href={explorerContractUrl(ACHIEVEMENT_CONTRACT_ID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 font-mono text-[10px] text-indigo-400 hover:text-indigo-300"
                  >
                    Verify <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}
        </motion.section>

        <div className="border-t border-white/5" />

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 2 — Trade on Mainnet
        ══════════════════════════════════════════════════════════════════ */}
        <motion.section
          id="trade"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.07 }}
        >
          <SectionHeader
            icon={<Compass className="h-4 w-4 text-secondary" />}
            title="Wanna trade on Mainnet?"
            subtitle="CosmosX does not host a Mainnet marketplace. Use an external Stellar NFT marketplace to list, bid, or transfer your Achievement."
          />

          <div className="mt-5 flex flex-col sm:flex-row gap-4">
            <a
              href={tradeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-between gap-3 rounded-2xl border border-secondary/30 bg-secondary/5 px-5 py-4 hover:border-secondary/60 transition group"
            >
              <div>
                <div className="font-display text-sm font-semibold text-white">Open External Marketplace</div>
                <div className="mt-1 font-mono text-[10px] text-muted-foreground truncate">
                  {EXTERNAL_MARKETPLACE_URL}
                </div>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-secondary transition group-hover:scale-110" />
            </a>

            {ACHIEVEMENT_CONTRACT_ID && (
              <a
                href={explorerContractUrl(ACHIEVEMENT_CONTRACT_ID)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4 hover:border-white/25 transition group"
              >
                <div>
                  <div className="font-display text-sm font-semibold text-white">View on Stellar Expert</div>
                  <div className="mt-1 font-mono text-[10px] text-muted-foreground">Inspect the Achievement contract</div>
                </div>
                <Globe className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-white" />
              </a>
            )}
          </div>

          <p className="mt-3 text-[10px] text-muted-foreground/70 leading-relaxed">
            CosmosX never holds custody of your assets. You will be redirected to{" "}
            <span className="font-mono text-foreground/60">{EXTERNAL_MARKETPLACE_URL}</span>.
          </p>
        </motion.section>

        <div className="border-t border-white/5" />

        {/* ══════════════════════════════════════════════════════════════════
            SECTION 3 — Mainnet Assets
        ══════════════════════════════════════════════════════════════════ */}
        <motion.section
          id="assets"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
        >
          <SectionHeader
            icon={<Globe className="h-4 w-4 text-indigo-400" />}
            title="Mainnet Assets"
            subtitle="Published exoplanet assets in the CosmosX ecosystem. View or trade them through the external marketplace."
          />

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EXOPLANETS_DATA.map((planet) => {
              const rarityClass = RARITY_COLORS[planet.rarity] ?? RARITY_COLORS.Common;
              const tradeLink = externalCollectionUrl();
              return (
                <div
                  key={planet.id}
                  className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 flex flex-col gap-2 hover:border-white/16 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-semibold text-foreground truncate">{planet.name}</span>
                    <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${rarityClass}`}>
                      {planet.rarity}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[9px] text-muted-foreground">
                    <span>{planet.type}</span>
                    <span>{planet.distance} ly</span>
                    <span>{planet.temperature} K</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-muted-foreground/80 line-clamp-2">{planet.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      Supply: {planet.availableSupply}/{planet.maxSupply}
                    </span>
                    <a
                      href={tradeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-secondary hover:text-secondary/80"
                    >
                      Trade <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

      </main>

      <footer className="border-t border-white/8 bg-slate-950/60 py-5 text-center z-10">
        <p className="font-mono text-[9px] text-muted-foreground uppercase tracking-widest">
          CosmosX · Education platform on Stellar · No Mainnet marketplace backend
        </p>
      </footer>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SectionHeader({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <h2 className="font-display text-lg font-bold text-white tracking-tight">{title}</h2>
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">{subtitle}</p>
    </div>
  );
}

function EmptyAchievementCard({
  emoji, label, description, badgeLabel, borderColor, cta,
}: {
  emoji: string;
  label: string;
  description: string;
  badgeLabel: string;
  borderColor: string;
  cta: { href: string; label: string };
}) {
  return (
    <div className={`rounded-2xl border ${borderColor} bg-white/[0.015] p-5 flex flex-col gap-3`}>
      <div className="flex items-center gap-3">
        <span className="text-3xl">{emoji}</span>
        <div>
          <div className="font-display text-sm font-semibold text-white/60">{label}</div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
            {badgeLabel}
          </span>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground leading-relaxed">{description}</p>
      <a
        href={cta.href}
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-secondary hover:text-secondary/80 transition"
      >
        <Zap className="h-3.5 w-3.5" /> {cta.label} →
      </a>
    </div>
  );
}
