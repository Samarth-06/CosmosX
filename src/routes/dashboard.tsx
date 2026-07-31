import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, Flame, Trophy, Star, ChevronRight, ArrowRight, Rocket,
  Target, Wallet, Globe, BookOpen, Award, Shield, Cpu, Lock,
  TrendingUp, Activity, Grid3X3, Clock, CheckCircle2, Circle,
  Copy, ExternalLink, Sparkles, Map, Users, BarChart3,
  Layers, Hexagon,
} from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  getUserState,
  getUserLevel,
  getNextLevelInfo,
  ALL_BADGES,
  LEVELS,
  LEVEL_THRESHOLDS,
  type UserState,
} from "@/lib/user-store";
import LiveActivityFeed from "@/components/LiveActivityFeed";
import { ProofScreen } from "@/features/achievements/ProofScreen";
import { WalletConnectButton } from "@/features/achievements/WalletConnectButton";
import { useWallet } from "@/features/achievements/useWallet";
import { useAuth } from "@/hooks/useAuth";
import { useUserProgress } from "@/hooks/useUserProgress";
import { getEarnedBadges as getModuleEarnedBadges } from "@/lib/module1-store";
import { getUserAchievements } from "@/lib/supabase-queries";
import AuthGate from "@/components/AuthGate";
import Nav from "@/components/Nav";

export const Route = createFileRoute("/dashboard")({
  component: DashboardProtected,
});

function DashboardProtected() {
  return (
    <AuthGate>
      <Dashboard />
    </AuthGate>
  );
}

/* ── Planet metadata ────────────────────────────────────────────────── */
const PLANETS = [
  { id: "mercury", name: "Mercury", topic: "Blockchain Foundations", emoji: "☿", color: "#00E5FF", route: "/planets/mercury" },
  { id: "venus", name: "Venus", topic: "Cryptography & Keys", emoji: "♀", color: "#F59E0B", route: "/planets/venus" },
  { id: "earth", name: "Earth", topic: "Consensus & Networks", emoji: "🌍", color: "#10B981", route: "/planets/earth" },
  { id: "mars", name: "Mars", topic: "Smart Contracts", emoji: "♂", color: "#EF4444", route: "/planets/mars" },
  { id: "jupiter", name: "Jupiter", topic: "Scalability & L2", emoji: "♃", color: "#F97316", route: "/planets/jupiter" },
  { id: "saturn", name: "Saturn", topic: "Tokens & Assets", emoji: "♄", color: "#8B5CF6", route: "/planets/saturn" },
  { id: "uranus", name: "Uranus", topic: "NFTs & Ownership", emoji: "⛢", color: "#06B6D4", route: "/planets/uranus" },
  { id: "neptune", name: "Neptune", topic: "Stellar Mainnet", emoji: "♆", color: "#3B82F6", route: "/planets/neptune" },
];

/* ── XP history mock (real data comes from Supabase progress) ────────── */
const generateXpHistory = (totalXp: number) => {
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now);
    d.setDate(now.getDate() - (11 - i));
    const factor = (i + 1) / 12;
    const noise = Math.random() * 0.15 - 0.075;
    return {
      day: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      xp: Math.max(0, Math.round(totalXp * (factor + noise))),
    };
  });
};

/* ── Skill radar data ─────────────────────────────────────────────────── */
const buildSkillData = (completedPlanets: string[], xp: number) => [
  { skill: "Wallets", value: completedPlanets.includes("mars") ? 85 : Math.min(80, xp / 80) },
  { skill: "Cryptography", value: completedPlanets.includes("venus") ? 90 : Math.min(70, xp / 100) },
  { skill: "Smart Contracts", value: completedPlanets.includes("jupiter") ? 80 : Math.min(60, xp / 120) },
  { skill: "NFTs", value: completedPlanets.includes("uranus") ? 75 : Math.min(50, xp / 150) },
  { skill: "DeFi", value: completedPlanets.includes("saturn") ? 70 : Math.min(40, xp / 180) },
  { skill: "Security", value: completedPlanets.includes("earth") ? 85 : Math.min(55, xp / 130) },
  { skill: "Stellar", value: completedPlanets.includes("neptune") ? 95 : Math.min(65, xp / 110) },
];

/* ── SVG Progress Ring ────────────────────────────────────────────────── */
function ProgressRing({ progress, size = 120, strokeWidth = 8, color = "#00E5FF", children }: {
  progress: number; size?: number; strokeWidth?: number; color?: string; children?: React.ReactNode;
}) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={strokeWidth}
          strokeLinecap="round" strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.3 }}
          style={{ filter: `drop-shadow(0 0 6px ${color}80)` }}
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  );
}

/* ── Skeleton loader ──────────────────────────────────────────────────── */
function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-white/[0.05] rounded-xl ${className}`} />;
}

/* ── Section header ───────────────────────────────────────────────────── */
function SectionHeader({ icon: Icon, label, action }: { icon: React.ComponentType<{ className?: string }>; label: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/5">
          <Icon className="h-3.5 w-3.5 text-secondary" />
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{label}</span>
      </div>
      {action}
    </div>
  );
}

/* ── Stat widget ──────────────────────────────────────────────────────── */
const StatWidget = memo(function StatWidget({
  icon: Icon, label, value, subValue, color, delay = 0,
}: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; label: string; value: string | number;
  subValue?: string; color: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-slate-900/70 to-[#040816]/90 p-4"
      style={{ borderColor: `${color}20` }}
    >
      <div className="absolute inset-0 opacity-5" style={{ background: `radial-gradient(ellipse at top left, ${color}, transparent 70%)` }} />
      <div className="flex items-start justify-between">
        <div className="relative">
          <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground mb-1.5">{label}</div>
          <div className="font-display text-xl font-bold text-foreground">{value}</div>
          {subValue && <div className="font-mono text-[10px] text-muted-foreground mt-0.5">{subValue}</div>}
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0" style={{ background: `${color}15`, boxShadow: `0 0 12px ${color}20` }}>
          <Icon className="h-4.5 w-4.5" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
});

/* ── Heatmap ──────────────────────────────────────────────────────────── */
function ActivityHeatmap({ activityDates }: { activityDates: string[] }) {
  const weeks = 15;
  const today = new Date();
  const cells = Array.from({ length: weeks * 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (weeks * 7 - 1 - i));
    const key = d.toISOString().split("T")[0];
    return { key, active: activityDates.includes(key), day: d.getDay() };
  });

  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-1 min-w-max">
        {/* Day labels */}
        <div className="flex flex-col gap-1 mr-1 mt-5">
          {dayLabels.map((d, i) => (
            <div key={i} className="h-3 w-3 flex items-center justify-end font-mono text-[8px] text-white/20">{i % 2 === 1 ? d : ""}</div>
          ))}
        </div>
        {/* Weeks */}
        {Array.from({ length: weeks }, (_, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {cells.slice(wi * 7, (wi + 1) * 7).map(({ key, active }) => (
              <div
                key={key}
                title={key}
                className={`h-3 w-3 rounded-[2px] transition-all ${
                  active
                    ? "bg-secondary/70 shadow-[0_0_4px_rgba(0,216,255,0.4)]"
                    : "bg-white/[0.04] hover:bg-white/10"
                }`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <span className="font-mono text-[9px] text-white/25">Less</span>
        {[0.04, 0.2, 0.4, 0.6, 0.8].map((o, i) => (
          <div key={i} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: `rgba(0,216,255,${o})` }} />
        ))}
        <span className="font-mono text-[9px] text-white/25">More</span>
      </div>
    </div>
  );
}

/* ── Planet road map card ────────────────────────────────────────────── */
const PlanetCard = memo(function PlanetCard({
  planet, progress, completed, unlocked, index,
}: {
  planet: typeof PLANETS[0]; progress: number; completed: boolean; unlocked: boolean; index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
    >
      <Link
        to={planet.route as any}
        className="group flex items-center gap-3 rounded-xl border bg-gradient-to-r from-slate-900/50 to-[#040816]/70 p-3 transition-all hover:border-white/15 hover:shadow-lg"
        style={{
          borderColor: unlocked ? `${planet.color}18` : "rgba(255,255,255,0.05)",
          pointerEvents: unlocked ? "auto" : "none",
          opacity: unlocked ? 1 : 0.35,
        }}
      >
        {/* Planet ring */}
        <ProgressRing progress={progress} size={44} strokeWidth={4} color={planet.color}>
          <span className="text-sm leading-none">{planet.emoji}</span>
        </ProgressRing>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-[13px] font-semibold text-foreground truncate">{planet.name}</span>
            {completed && (
              <span className="flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] text-emerald-400">
                <CheckCircle2 className="h-2.5 w-2.5" /> Done
              </span>
            )}
            {!unlocked && (
              <span className="flex items-center gap-0.5 rounded-full bg-white/5 px-1.5 py-0.5 font-mono text-[8px] text-white/30">
                <Lock className="h-2.5 w-2.5" /> Locked
              </span>
            )}
          </div>
          <div className="text-[10px] text-muted-foreground truncate mt-0.5">{planet.topic}</div>
        </div>

        <div className="flex flex-col items-end shrink-0">
          <span className="font-mono text-sm font-bold" style={{ color: planet.color }}>{progress}%</span>
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/50 transition group-hover:translate-x-0.5 mt-0.5" />
        </div>
      </Link>
    </motion.div>
  );
});

/* ── Main Dashboard ──────────────────────────────────────────────────── */
function Dashboard() {
  const [user, setUser] = useState<UserState | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { user: authUser } = useAuth();
  const { progress } = useUserProgress(authUser?.id ?? null);
  const [cloudAchievements, setCloudAchievements] = useState<string[]>([]);
  const { address: walletAddress } = useWallet();
  const [copiedAddress, setCopiedAddress] = useState(false);

  useEffect(() => {
    const u = getUserState();
    setUser(u);
    setTimeout(() => setIsLoading(false), 600);
    if (authUser?.id) {
      getUserAchievements(authUser.id)
        .then((list) => {
          if (list?.length) setCloudAchievements(list.map((a) => a.achievement_key));
        })
        .catch(() => {});
    }
  }, [authUser?.id]);

  const totalXP = progress ? progress.total_xp : (user?.xp ?? 0);
  const level = getUserLevel(totalXP);
  const nextInfo = getNextLevelInfo(totalXP);
  const streakDays = progress ? progress.current_streak_days : (user?.streak ?? 0);

  const moduleStoreBadges = useMemo(() => getModuleEarnedBadges(), []);
  const allEarnedIds = useMemo(() => Array.from(new Set([
    ...(user?.earnedBadgeIds ?? []),
    ...moduleStoreBadges,
    ...cloudAchievements,
  ])), [user?.earnedBadgeIds, moduleStoreBadges, cloudAchievements]);

  const earnedBadges = ALL_BADGES.filter((b) => allEarnedIds.includes(b.id));
  const lockedBadges = ALL_BADGES.filter((b) => !earnedBadges.some((eb) => eb.id === b.id));

  const xpHistory = useMemo(() => generateXpHistory(totalXP), [totalXP]);
  const skillData = useMemo(() =>
    buildSkillData(user?.completedPlanets ?? [], totalXP),
    [user?.completedPlanets, totalXP]
  );

  const planetsCompleted = user?.completedPlanets?.length ?? 0;
  const overallMastery = Math.round((planetsCompleted / 8) * 100);
  const rankNumber = Math.max(1, 284 - planetsCompleted * 12 - Math.floor(totalXP / 50));

  const handleCopyAddress = () => {
    if (!walletAddress) return;
    navigator.clipboard.writeText(walletAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  if (!user && !isLoading) return null;

  /* ── Skeleton state ───────────────────────────────────────── */
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Nav />
        <div className="pt-28 pb-12 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-3 space-y-4">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
            <div className="lg:col-span-9 space-y-4">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 w-full" />)}
              </div>
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const u = user!;

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Background */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,white_0.7px,transparent_0.7px)] bg-[size:22px_22px] opacity-[0.05]" />
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/10 via-transparent to-purple-950/10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <Nav />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6">

        {/* ═══════════════════════════════════════════════════════ */}
        {/* SECTION 1: Explorer Profile Hero                        */}
        {/* ═══════════════════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8 rounded-3xl border border-white/8 bg-gradient-to-br from-slate-900/80 via-[#040816]/90 to-slate-900/80 p-6 overflow-hidden relative"
        >
          {/* Decorative gradient */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-0 w-80 h-40 bg-cyan-500/8 rounded-full blur-2xl -translate-x-1/4 -translate-y-1/4" />
            <div className="absolute bottom-0 right-0 w-80 h-40 bg-purple-500/8 rounded-full blur-2xl translate-x-1/4 translate-y-1/4" />
          </div>

          <div className="relative flex flex-col lg:flex-row gap-6 items-start lg:items-center">
            {/* Avatar + XP ring */}
            <div className="flex items-center gap-5 shrink-0">
              <ProgressRing progress={nextInfo.progress} size={96} strokeWidth={5} color="#00E5FF">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center text-2xl">
                  {authUser?.user_metadata?.avatar_url ? (
                    <img src={authUser.user_metadata.avatar_url} className="w-full h-full rounded-full object-cover" alt="Avatar" />
                  ) : (
                    <span>🚀</span>
                  )}
                </div>
              </ProgressRing>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-xl font-bold text-foreground">
                    {authUser?.user_metadata?.full_name || authUser?.email?.split("@")[0] || "Commander"}
                  </h1>
                  <span className="rounded-full border border-secondary/30 bg-secondary/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-secondary">
                    {level}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Zap className="h-3.5 w-3.5 text-secondary" />
                    <span className="text-foreground font-semibold">{totalXP.toLocaleString()}</span> XP
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Flame className="h-3.5 w-3.5 text-orange-400" />
                    <span className="text-foreground font-semibold">{streakDays}</span>-day streak
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                    <Trophy className="h-3.5 w-3.5 text-amber-400" />
                    Rank <span className="text-foreground font-semibold">#{rankNumber}</span>
                  </div>
                </div>

                {/* Next level progress bar */}
                <div className="mt-3 max-w-xs">
                  <div className="flex justify-between font-mono text-[9px] text-muted-foreground mb-1">
                    <span>{level} → {nextInfo.level}</span>
                    <span>{nextInfo.progress}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/6 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${nextInfo.progress}%` }}
                      transition={{ duration: 1.2, delay: 0.4, ease: "easeOut" }}
                      className="h-full rounded-full bg-gradient-to-r from-secondary via-primary to-accent"
                      style={{ boxShadow: "0 0 8px rgba(0,216,255,0.5)" }}
                    />
                  </div>
                  <div className="font-mono text-[9px] text-muted-foreground mt-1">
                    {nextInfo.xpToNext.toLocaleString()} XP to {nextInfo.level}
                  </div>
                </div>
              </div>
            </div>

            {/* Level milestones */}
            <div className="flex-1 hidden xl:flex flex-col justify-center">
              <div className="font-mono text-[9px] text-muted-foreground uppercase tracking-widest mb-2">Level Progression</div>
              <div className="flex gap-1.5 items-end">
                {LEVELS.map((lvl) => {
                  const done = totalXP >= LEVEL_THRESHOLDS[lvl];
                  const active = lvl === level;
                  return (
                    <div key={lvl} className="flex-1 text-center">
                      <div
                        className="h-1.5 rounded-full transition-all"
                        style={{
                          background: done ? (active ? "#00E5FF" : "rgba(0,216,255,0.4)") : "rgba(255,255,255,0.06)",
                          boxShadow: active ? "0 0 8px rgba(0,229,255,0.6)" : undefined,
                        }}
                      />
                      <div className={`mt-1.5 font-mono text-[7px] whitespace-nowrap ${active ? "text-secondary" : done ? "text-white/40" : "text-white/15"}`}>
                        {lvl.split(" ")[0]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick actions */}
            <div className="flex flex-col gap-2 shrink-0">
              <Link
                to="/planets/mercury"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-glow px-4 py-2.5 text-xs font-bold text-white shadow-[0_0_20px_-4px_var(--color-primary)] transition hover:shadow-[0_0_28px_-2px_var(--color-primary)]"
              >
                <Rocket className="h-3.5 w-3.5" /> Continue Mission
              </Link>
              <Link
                to="/marketplace"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition"
              >
                <Globe className="h-3.5 w-3.5" /> Open Marketplace
              </Link>
              <Link
                to="/leaderboard"
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition"
              >
                <Users className="h-3.5 w-3.5" /> Leaderboard
              </Link>
            </div>
          </div>

          {/* Wallet status strip */}
          <div className="relative mt-5 pt-4 border-t border-white/6 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="font-mono text-[10px] text-muted-foreground uppercase tracking-widest">Stellar Wallet</span>
            </div>
            {walletAddress ? (
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" style={{ boxShadow: "0 0 5px rgba(52,211,153,0.8)" }} />
                <span className="font-mono text-xs text-emerald-200">{walletAddress.slice(0, 6)}…{walletAddress.slice(-6)}</span>
                <button onClick={handleCopyAddress} className="rounded p-1 hover:bg-white/10 transition" title="Copy address">
                  {copiedAddress
                    ? <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    : <Copy className="h-3 w-3 text-muted-foreground hover:text-white" />
                  }
                </button>
              </div>
            ) : (
              <WalletConnectButton compact />
            )}

            {/* Blockchain mastery */}
            <div className="ml-auto flex items-center gap-2">
              <span className="font-mono text-[10px] text-muted-foreground">Blockchain Mastery</span>
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-20 rounded-full bg-white/6 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${overallMastery}%` }}
                    transition={{ duration: 1, delay: 0.6 }}
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
                  />
                </div>
                <span className="font-mono text-xs font-bold text-secondary">{overallMastery}%</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* SECTION 2: Key Stats Row                               */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatWidget icon={Zap} label="Total XP" value={totalXP.toLocaleString()} subValue={`${nextInfo.progress}% to next`} color="#00E5FF" delay={0.05} />
          <StatWidget icon={Flame} label="Day Streak" value={`${streakDays}d`} subValue="Keep it going!" color="#F97316" delay={0.1} />
          <StatWidget icon={Trophy} label="Badges" value={`${earnedBadges.length}/${ALL_BADGES.length}`} subValue="achievements" color="#F59E0B" delay={0.15} />
          <StatWidget icon={Map} label="Planets" value={`${planetsCompleted}/8`} subValue="explored" color="#8B5CF6" delay={0.2} />
        </div>

        {/* ═══════════════════════════════════════════════════════ */}
        {/* SECTION 3: Main content grid                          */}
        {/* ═══════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

          {/* ── LEFT COLUMN (8/12) ─────────────────────────────── */}
          <div className="lg:col-span-8 space-y-6">

            {/* Planet Roadmap */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={Map} label="Planet Roadmap" action={
                <Link to="/" className="font-mono text-[10px] text-secondary hover:text-secondary/80 transition flex items-center gap-1">
                  View Map <ExternalLink className="h-3 w-3" />
                </Link>
              } />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PLANETS.map((planet, idx) => {
                  const progress = u.planetProgress[planet.id] ?? 0;
                  const completed = u.completedPlanets.includes(planet.id);
                  const unlocked = idx === 0 || u.completedPlanets.includes(PLANETS[idx - 1]?.id ?? "");
                  return (
                    <PlanetCard
                      key={planet.id}
                      planet={planet}
                      progress={progress}
                      completed={completed}
                      unlocked={unlocked}
                      index={idx}
                    />
                  );
                })}
              </div>
            </motion.section>

            {/* XP Progression Chart */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={TrendingUp} label="XP Progression" action={
                <span className="font-mono text-[10px] text-muted-foreground">Last 12 days</span>
              } />
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={xpHistory} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                    <defs>
                      <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00E5FF" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#00E5FF" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} interval={2} />
                    <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 9, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: "rgba(4,8,22,0.9)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontFamily: "JetBrains Mono", fontSize: 11 }}
                      labelStyle={{ color: "rgba(255,255,255,0.5)" }}
                      itemStyle={{ color: "#00E5FF" }}
                    />
                    <Area type="monotone" dataKey="xp" stroke="#00E5FF" strokeWidth={2} fill="url(#xpGradient)" dot={false} activeDot={{ r: 4, fill: "#00E5FF", strokeWidth: 0 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.section>

            {/* Activity Heatmap */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={Activity} label="Activity Heatmap" action={
                <div className="flex items-center gap-1.5 font-mono text-[10px]">
                  <Flame className="h-3 w-3 text-orange-400" />
                  <span className="text-foreground font-semibold">{streakDays}</span>
                  <span className="text-muted-foreground">day streak</span>
                </div>
              } />
              <ActivityHeatmap activityDates={u.activityDates} />
            </motion.section>

            {/* Badges / Achievements Gallery */}
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={Award} label="Achievement Gallery" action={
                <span className="font-mono text-[10px] text-amber-400">{earnedBadges.length} earned</span>
              } />

              {/* Earned */}
              {earnedBadges.length > 0 && (
                <div className="mb-3">
                  <div className="font-mono text-[9px] text-emerald-400/60 uppercase tracking-widest mb-2">Unlocked</div>
                  <div className="flex flex-wrap gap-2">
                    {earnedBadges.map((badge) => (
                      <motion.div
                        key={badge.id}
                        whileHover={{ scale: 1.08, y: -2 }}
                        title={`${badge.name}: ${badge.description}`}
                        className="group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 to-amber-800/10 text-2xl shadow-[0_0_15px_rgba(245,158,11,0.15)] transition hover:shadow-[0_0_20px_rgba(245,158,11,0.3)]"
                      >
                        {badge.icon}
                        <div className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-70" />
                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 min-w-[120px]">
                          <div className="rounded-lg border border-white/10 bg-[#040816]/95 px-2 py-1.5 text-center shadow-xl">
                            <div className="font-display text-[10px] font-semibold text-white">{badge.name}</div>
                            <div className="font-mono text-[8px] text-muted-foreground mt-0.5">{badge.description}</div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Locked */}
              {lockedBadges.length > 0 && (
                <div>
                  <div className="font-mono text-[9px] text-white/25 uppercase tracking-widest mb-2">Locked</div>
                  <div className="flex flex-wrap gap-2">
                    {lockedBadges.slice(0, 12).map((badge) => (
                      <div
                        key={badge.id}
                        title={`Locked: ${badge.description}`}
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/5 bg-white/[0.02] text-2xl opacity-20 grayscale cursor-not-allowed"
                      >
                        {badge.icon}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.section>
          </div>

          {/* ── RIGHT COLUMN (4/12) ────────────────────────────── */}
          <div className="lg:col-span-4 space-y-6">

            {/* Skill Radar */}
            <motion.section
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.22 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={BarChart3} label="Skill Radar" />
              <div className="h-52 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={skillData} margin={{ top: 8, right: 20, bottom: 8, left: 20 }}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)" />
                    <PolarAngleAxis
                      dataKey="skill"
                      tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 9, fontFamily: "JetBrains Mono" }}
                    />
                    <Radar
                      name="Skills"
                      dataKey="value"
                      stroke="#00E5FF"
                      fill="#00E5FF"
                      fillOpacity={0.12}
                      strokeWidth={1.5}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.section>

            {/* Next Mission */}
            <motion.section
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.27 }}
              className="overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-950/30 to-[#040816]/90 p-5 shadow-[0_0_30px_rgba(0,229,255,0.06)]"
            >
              <SectionHeader icon={Target} label="Next Mission" />
              <div className="text-2xl mb-2">♀</div>
              <h3 className="font-display text-base font-bold text-foreground">Venus — Cryptography</h3>
              <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                Hash Forge Lab: see SHA-256 avalanche effects live. Earn the Hash Cracker badge.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5">Beginner</span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5">~70 min</span>
                <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-amber-400">+400 XP</span>
              </div>
              <Link
                to="/planets/venus"
                className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-secondary/80 to-cyan-400/80 py-2.5 text-xs font-bold text-background transition hover:from-secondary hover:to-cyan-400"
              >
                Launch Mission <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.section>

            {/* Blockchain Proof */}
            <motion.section
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.32 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={Shield} label="Blockchain Proof" />
              <ProofScreen />
            </motion.section>

            {/* NFT Collection Preview */}
            <motion.section
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.37 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 p-5"
            >
              <SectionHeader icon={Sparkles} label="NFT Collection" action={
                <Link to="/marketplace" className="font-mono text-[10px] text-secondary hover:text-secondary/80 transition flex items-center gap-1">
                  Browse <ExternalLink className="h-3 w-3" />
                </Link>
              } />
              {earnedBadges.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 p-6 text-center">
                  <Sparkles className="h-6 w-6 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="font-mono text-[10px] text-muted-foreground">Complete missions to earn NFTs</p>
                  <Link to="/marketplace" className="mt-2 inline-block font-mono text-[10px] text-secondary hover:underline">
                    Visit Marketplace →
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {earnedBadges.slice(0, 6).map((badge) => (
                    <div key={badge.id} className="aspect-square rounded-xl border border-white/8 bg-gradient-to-br from-slate-800/50 to-[#040816]/80 flex items-center justify-center text-xl">
                      {badge.icon}
                    </div>
                  ))}
                </div>
              )}
            </motion.section>

            {/* Live Activity */}
            <motion.section
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.42 }}
              className="rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80 overflow-hidden"
            >
              <div className="p-4 pb-0">
                <SectionHeader icon={Activity} label="Live Activity" action={
                  <span className="flex items-center gap-1 font-mono text-[9px] text-emerald-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE
                  </span>
                } />
              </div>
              <LiveActivityFeed maxItems={5} />
            </motion.section>

            {/* Leaderboard rank card */}
            <motion.section
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.47 }}
              className="rounded-2xl border border-amber-500/15 bg-gradient-to-br from-amber-950/20 to-[#040816]/90 p-5"
            >
              <SectionHeader icon={Users} label="Global Rank" />
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-amber-900/10 border border-amber-500/20 flex items-center justify-center">
                    <span className="font-display text-xl font-black text-amber-400">#{rankNumber}</span>
                  </div>
                  <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-amber-400 flex items-center justify-center">
                    <Star className="h-2.5 w-2.5 text-amber-900 fill-current" />
                  </div>
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-foreground">Global Explorer</div>
                  <div className="font-mono text-[10px] text-muted-foreground mt-0.5">
                    Top {Math.max(1, Math.round((rankNumber / 5000) * 100))}% worldwide
                  </div>
                  <Link to="/leaderboard" className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] text-amber-400 hover:text-amber-300 transition">
                    View leaderboard <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </motion.section>

          </div>
        </div>
      </div>
    </div>
  );
}
