import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { STELLAR_NETWORK } from "@/lib/stellar/network";
import {
  Wallet,
  ShieldCheck,
  Key,
  Globe,
  ArrowRight,
  ChevronLeft,
  X,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from "lucide-react";

/**
 * WalletTutorial — First-time wallet onboarding for CosmosX
 *
 * This is a TUTORIAL / EDUCATIONAL FLOW only.
 * It explains what wallets are, how to install Freighter, and how to connect.
 * It does NOT generate, store, or handle private keys.
 *
 * Shown automatically on first wallet connect attempt (localStorage flag).
 * Can be manually opened via the "New to wallets?" link on WalletConnectButton.
 */

const TUTORIAL_SEEN_KEY = "cosmosx-wallet-tutorial-seen";

export function hasSeenWalletTutorial(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(TUTORIAL_SEEN_KEY) === "true";
}

export function markWalletTutorialSeen(): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(TUTORIAL_SEEN_KEY, "true");
  }
}

interface WalletTutorialProps {
  isOpen: boolean;
  onClose: () => void;
  /** Called when the user is ready to connect (after tutorial). */
  onProceedToConnect: () => void;
}

interface TutorialSlide {
  icon: React.ReactNode;
  color: string;
  title: string;
  body: string;
  tip?: string;
  warning?: string;
  cta?: string;
  link?: { label: string; href: string };
}

const IS_MAINNET = STELLAR_NETWORK === "PUBLIC";

const SLIDES: TutorialSlide[] = [
  {
    icon: <Globe className="h-6 w-6" />,
    color: "#6366F1",
    title: "Why CosmosX uses a wallet",
    body:
      "CosmosX mints real on-chain achievements and lets you trade exoplanet collectibles on the Stellar blockchain. To do that, you need a Stellar wallet — it's your identity, your signature, and your proof of ownership all in one.",
    tip: "Your wallet stores your achievements forever, independent of CosmosX. Even if this website goes away, your blockchain proof remains.",
  },
  {
    icon: <Wallet className="h-6 w-6" />,
    color: "#8B5CF6",
    title: "Step 1 — Install Freighter",
    body:
      "Freighter is the recommended Stellar wallet extension for Chrome and Firefox. It's built by Stellar Development Foundation and is the standard for Stellar dApps.",
    cta: "Install Freighter",
    link: {
      label: "→ freighter.app",
      href: "https://www.freighter.app/",
    },
    tip: IS_MAINNET
      ? "Already have Freighter? Skip ahead — you just need to confirm it's set to Mainnet mode."
      : "Already have Freighter? Skip ahead — you just need to switch it to Testnet mode.",
  },
  {
    icon: <Key className="h-6 w-6" />,
    color: "#EC4899",
    title: "Step 2 — Create or import a wallet",
    body:
      "When Freighter opens for the first time, you'll be asked to create a new wallet or import an existing one using a 12 or 24-word recovery phrase.\n\nChoose \"Create new wallet\" and write down the recovery phrase on paper. That phrase is the only backup of your wallet.",
    warning: "Never share your secret recovery phrase with anyone — including CosmosX. We will never ask for it.",
    tip: IS_MAINNET
      ? "On Mainnet, your wallet holds real assets. Keep your recovery phrase offline and safe."
      : "For Testnet learning, you can use a fresh wallet with no real funds. There's no risk.",
  },
  {
    icon: <Lock className="h-6 w-6" />,
    color: "#F59E0B",
    title: "Step 3 — Understand your keys",
    body:
      "Every Stellar wallet has two keys:\n\n• Public key (G...): Your address. Safe to share — this is how others send you assets and how CosmosX identifies you on-chain.\n\n• Private key (S...): Your password. Never leave your wallet, never share it.\n\nCosmosX only ever sees your public key. Your private key stays in Freighter.",
  },
  IS_MAINNET
    ? {
        icon: <Globe className="h-6 w-6" />,
        color: "#10B981",
        title: "Step 4 — Switch Freighter to Mainnet",
        body:
          "CosmosX is running on Stellar Mainnet — real on-chain achievements with permanent proof.\n\nIn Freighter: click the network selector (top right) → choose \"Mainnet\".\n\nYou will need a small amount of real XLM to pay transaction fees (typically less than 0.01 XLM per claim).",
        link: {
          label: "→ Get XLM on Coinbase / Binance",
          href: "https://www.coinbase.com/price/stellar",
        },
      }
    : {
        icon: <Globe className="h-6 w-6" />,
        color: "#10B981",
        title: "Step 4 — Switch Freighter to Testnet",
        body:
          "CosmosX currently runs on Stellar Testnet — a free sandbox where you can learn and earn achievements without real money.\n\nIn Freighter: click the network selector (top right) → choose \"Test SDF Network\".\n\nTestnet XLM is free and has no real value. You can get it from the Stellar Friendbot.",
        link: {
          label: "→ Get free Testnet XLM (Friendbot)",
          href: "https://laboratory.stellar.org/#account-creator",
        },
      },
  {
    icon: <ShieldCheck className="h-6 w-6" />,
    color: "#06B6D4",
    title: "Step 5 — Connect to CosmosX",
    body:
      'Click "Connect Wallet" to open the wallet picker. Select Freighter and approve the connection request.\n\nCosmosX will ask for your public key only. When you later mint an achievement or trade an asset, Freighter will show you the transaction details — you must explicitly approve every signature.',
    tip: "You can disconnect your wallet at any time. CosmosX never retains access after you close the session.",
  },
  {
    icon: <CheckCircle2 className="h-6 w-6" />,
    color: "#22C55E",
    title: "Step 6 — Verify on Stellar Expert",
    body:
      "After minting your first achievement, you can verify it on Stellar Expert — an independent Stellar blockchain explorer. Anyone with your public key can confirm you own the achievement.\n\nThis works even without CosmosX. The proof lives on the Stellar ledger permanently.",
    link: IS_MAINNET
      ? {
          label: "→ Stellar Expert (Mainnet explorer)",
          href: "https://stellar.expert/explorer/public",
        }
      : {
          label: "→ Stellar Expert (Testnet explorer)",
          href: "https://stellar.expert/explorer/testnet",
        },
    cta: "Ready — connect my wallet",
  },
];

export function WalletTutorial({ isOpen, onClose, onProceedToConnect }: WalletTutorialProps) {
  const [step, setStep] = useState(0);
  const [dontShow, setDontShow] = useState(false);

  const slide = SLIDES[step];
  const isFirst = step === 0;
  const isLast = step === SLIDES.length - 1;

  function handleClose() {
    if (dontShow) markWalletTutorialSeen();
    setStep(0);
    onClose();
  }

  function handleProceed() {
    markWalletTutorialSeen();
    setStep(0);
    onProceedToConnect();
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/75 px-4 pt-24 pb-8 backdrop-blur-sm sm:pt-28"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-[0_24px_64px_rgba(0,0,0,0.85)]"
      >
        {/* Progress dots */}
        <div className="flex gap-1.5 px-5 pt-5 pb-0">
          {SLIDES.map((_, i) => (
            <div
              key={i}
              className="h-1 flex-1 rounded-full transition-all duration-300"
              style={{
                backgroundColor:
                  i <= step ? slide.color : "rgba(255,255,255,0.08)",
              }}
            />
          ))}
        </div>

        {/* Close */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-white transition z-10"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Step label */}
        <div className="px-5 pt-4 pb-0 flex items-center justify-between">
          <span className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
            Wallet Tutorial — Step {step + 1} of {SLIDES.length}
          </span>
        </div>

        {/* Slide content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="px-5 py-5 min-h-[280px] flex flex-col gap-4"
          >
            {/* Icon + title */}
            <div className="flex items-start gap-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${slide.color}cc, ${slide.color}55)`,
                  boxShadow: `0 0 16px ${slide.color}30`,
                }}
              >
                <span style={{ color: "white" }}>{slide.icon}</span>
              </div>
              <div>
                <h3 className="font-display text-[15px] font-bold text-white leading-snug">
                  {slide.title}
                </h3>
              </div>
            </div>

            {/* Body text */}
            <p className="text-[12.5px] leading-relaxed text-slate-300 whitespace-pre-line">
              {slide.body}
            </p>

            {/* Warning */}
            {slide.warning && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/5 px-3.5 py-2.5">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-red-400" />
                <p className="text-[11px] leading-relaxed text-red-300">{slide.warning}</p>
              </div>
            )}

            {/* Tip */}
            {slide.tip && (
              <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/15 bg-cyan-500/5 px-3.5 py-2.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cyan-400" />
                <p className="text-[11px] leading-relaxed text-cyan-300">{slide.tip}</p>
              </div>
            )}

            {/* External link */}
            {slide.link && (
              <a
                href={slide.link.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] transition"
                style={{ color: slide.color }}
              >
                <ExternalLink className="h-3 w-3" />
                {slide.link.label}
              </a>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <div className="border-t border-white/5 bg-white/[0.02] px-5 py-4 flex flex-col gap-3">
          {/* Don't show again (only on last step) */}
          {isLast && (
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <button
                type="button"
                role="checkbox"
                aria-checked={dontShow}
                onClick={() => setDontShow((v) => !v)}
                className={`relative h-4 w-4 rounded border transition ${
                  dontShow
                    ? "border-cyan-500 bg-cyan-500/20"
                    : "border-white/20 bg-white/5"
                }`}
              >
                {dontShow && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="text-cyan-400 text-[10px] font-bold leading-none">✓</span>
                  </span>
                )}
              </button>
              <span className="text-[11px] text-slate-400">Don't show this tutorial again</span>
            </label>
          )}

          {/* Navigation */}
          <div className="flex gap-2.5">
            {!isFirst && (
              <button
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[11px] font-mono font-semibold text-slate-300 hover:bg-white/8 transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Back
              </button>
            )}

            {isFirst && (
              <button
                onClick={handleClose}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-[11px] font-mono font-semibold text-slate-400 hover:bg-white/8 transition"
              >
                Skip tutorial
              </button>
            )}

            {isLast ? (
              <button
                onClick={handleProceed}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[11px] font-mono font-bold text-white transition"
                style={{
                  background: `linear-gradient(135deg, ${slide.color}dd, ${slide.color}99)`,
                  boxShadow: `0 0 16px ${slide.color}30`,
                }}
              >
                Connect Wallet
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setStep((s) => Math.min(SLIDES.length - 1, s + 1))}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-[11px] font-mono font-bold text-white transition"
                style={{
                  background: `linear-gradient(135deg, ${slide.color}cc, ${slide.color}66)`,
                }}
              >
                Next
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
