/**
 * MarketplaceHub — read-only Mainnet integration hub at /hub.
 *
 * Three clear sections:
 *  1. Your Achievement  — on-chain proof of the soulbound Achievement NFT.
 *  2. Trade on Mainnet  — external link to a Stellar NFT marketplace.
 *  3. Mainnet Assets    — read-only catalog of the published exoplanet assets.
 *
 * No buy/sell UI. No CosmosX-hosted Mainnet marketplace backend. Clean and purposeful.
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
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";

import {
  ACHIEVEMENT_CONTRACT_ID,
  STELLAR_NETWORK,
  explorerContractUrl,
} from "@/lib/stellar/network";
import {
  EXTERNAL_MARKETPLACE_URL,
  EXTERNAL_COLLECTION_URL,
  externalCollectionUrl,
} from "@/lib/stellar/hub";
import { getAchievementProof, type AchievementProof } from "@/features/achievements/proof-store";
import { EXOPLANETS_DATA } from "@/lib/exoplanets-data";

const NETWORK_LABEL = STELLAR_NETWORK === "PUBLIC" ? "Stellar Mainnet" : "Stellar Testnet";
const EXPLORER_NET = STELLAR_NETWORK === "PUBLIC" ? "public" : "testnet";

const RARITY_COLORS: Record<string, string> = {
  Legendary: "text-amber-400 border-amber-400/30 bg-amber-400/8",
  Epic: "text-purple-400 border-purple-400/30 bg-purple-400/8",
  Rare: "text-cyan-400 border-cyan-400/30 bg-cyan-400/8",
  Uncommon: "text-emerald-400 border-emerald-400/30 bg-emerald-400/8",
  Common: "text-slate-400 border-slate-400/30 bg-slate-400/8",
};

function shortenMiddle(s: string, head = 8, tail = 6): string {
  return s.length > head + tail ? `${s.slice(0, head)}…${s.slice(-tail)}` : s;
}

export default function MarketplaceHub() {
  const [proof, setProof] = useState<AchievementProof | null>(null);
  const [copied, setCopied] = useState<"contract" | "tx" | null>(null);

  useEffect(() => {
    setProof(getAchievementProof());
  }, []);

  const handleCopy = async (value: string, kind: "contract" | "tx") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast.error("Could not copy to clipboard.");
    }
  };

  const tradeUrl = EXTERNAL_COLLECTION_URL || EXTERNAL_MARKETPLACE_URL;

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

        {/* ──────────────────────────────────────────────────────────────────────
            SECTION 1 — Your Achievement
        ─────────────────────────────────────────────────────────────────────── */}
        <motion.section
          id="achievement"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <SectionHeader
            icon={<Sparkles className="h-4 w-4 text-amber-400" />}
            title="Your Achievement"
            subtitle="Your soulbound CosmosX Achievement NFT — verified on-chain, non-transferable."
          />

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Contract row */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 space-y-2">
              <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Achievement Contract
              </div>
              {ACHIEVEMENT_CONTRACT_ID ? (
                <>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-secondary truncate" title={ACHIEVEMENT_CONTRACT_ID}>
                      {shortenMiddle(ACHIEVEMENT_CONTRACT_ID)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(ACHIEVEMENT_CONTRACT_ID, "contract")}
                      className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-muted-foreground transition hover:bg-white/10"
                    >
                      {copied === "contract" ? (
                        <><Check className="h-3 w-3 text-emerald-400" /> Copied</>
                      ) : (
                        <><Copy className="h-3 w-3" /> Copy</>
                      )}
                    </button>
                  </div>
                  <a
                    href={explorerContractUrl(ACHIEVEMENT_CONTRACT_ID)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[10px] font-mono text-indigo-400 hover:text-indigo-300"
                  >
                    View on Stellar Expert <ArrowUpRight className="h-3 w-3" />
                  </a>
                </>
              ) : (
                <p className="text-[10px] text-amber-300/80">
                  VITE_ACHIEVEMENT_CONTRACT_ID not set.
                </p>
              )}
            </div>

            {/* Claim tx row */}
            {proof ? (
              <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-2">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                    Your Claim Transaction
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-emerald-300 truncate" title={proof.txHash}>
                    {shortenMiddle(proof.txHash)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(proof.txHash, "tx")}
                    className="flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-muted-foreground transition hover:bg-white/10"
                  >
                    {copied === "tx" ? (
                      <><Check className="h-3 w-3 text-emerald-400" /> Copied</>
                    ) : (
                      <><Copy className="h-3 w-3" /> Copy</>
                    )}
                  </button>
                </div>
                <a
                  href={`https://stellar.expert/explorer/${EXPLORER_NET}/tx/${proof.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 hover:text-emerald-300"
                >
                  View on Stellar Expert <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-4 flex flex-col justify-between">
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  No achievement claimed yet. Complete the Neptune mission to mint your soulbound
                  Achievement NFT on Stellar Mainnet.
                </p>
                <Link
                  to="/claim"
                  className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-secondary hover:text-secondary/80"
                >
                  <Rocket className="h-3.5 w-3.5" /> Claim Mainnet achievement →
                </Link>
              </div>
            )}
          </div>
        </motion.section>

        {/* Divider */}
        <div className="border-t border-white/5" />

        {/* ──────────────────────────────────────────────────────────────────────
            SECTION 2 — Trade on Mainnet
        ─────────────────────────────────────────────────────────────────────── */}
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
                <div className="font-display text-sm font-semibold text-white">
                  Open External Marketplace
                </div>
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
                  <div className="font-display text-sm font-semibold text-white">
                    View on Stellar Expert
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                    Inspect the Achievement contract
                  </div>
                </div>
                <Globe className="h-4 w-4 shrink-0 text-muted-foreground transition group-hover:text-white" />
              </a>
            )}
          </div>

          <p className="mt-3 text-[10px] text-muted-foreground/70 leading-relaxed">
            You will leave CosmosX and be redirected to{" "}
            <span className="font-mono text-foreground/60">{EXTERNAL_MARKETPLACE_URL}</span>.
            CosmosX never holds custody of your assets.
          </p>
        </motion.section>

        {/* Divider */}
        <div className="border-t border-white/5" />

        {/* ──────────────────────────────────────────────────────────────────────
            SECTION 3 — Mainnet Assets
        ─────────────────────────────────────────────────────────────────────── */}
        <motion.section
          id="assets"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
        >
          <SectionHeader
            icon={<Globe className="h-4 w-4 text-indigo-400" />}
            title="Mainnet Assets"
            subtitle="Published exoplanet assets available in the CosmosX ecosystem. View or trade them through the external marketplace above."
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
                    <span className="font-display text-sm font-semibold text-foreground truncate">
                      {planet.name}
                    </span>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${rarityClass}`}
                    >
                      {planet.rarity}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[9px] text-muted-foreground">
                    <span>{planet.type}</span>
                    <span>{planet.distance} ly</span>
                    <span>{planet.temperature} K</span>
                  </div>

                  <p className="text-[10px] leading-relaxed text-muted-foreground/80 line-clamp-2">
                    {planet.description}
                  </p>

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

function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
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
