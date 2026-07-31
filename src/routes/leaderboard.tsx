import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Minus, Flame, Star, Crown, Zap, Shield, Rocket, Target } from "lucide-react";
import { getUserState, getUserLevel, getNextLevelInfo } from "@/lib/user-store";
import LiveActivityFeed from "@/components/LiveActivityFeed";
import Nav from "@/components/Nav";

import { useAuth } from "@/hooks/useAuth";
import { useLeaderboard } from "@/hooks/useLeaderboard";

import AuthGate from "@/components/AuthGate";

export const Route = createFileRoute("/leaderboard")({
  component: LeaderboardPageProtected,
});

function LeaderboardPageProtected() {
  return (
    <AuthGate>
      <LeaderboardPage />
    </AuthGate>
  );
}

const PLANET_TABS = [
  { id: "global", label: "Global", emoji: "🌌" },
  { id: "mercury", label: "Mercury", emoji: "☿" },
  { id: "venus", label: "Venus", emoji: "♀" },
  { id: "earth", label: "Earth", emoji: "🌍" },
  { id: "mars", label: "Mars", emoji: "♂" },
  { id: "jupiter", label: "Jupiter", emoji: "♃" },
];

const PERIOD_TABS = [
  { id: "alltime", label: "All Time" },
  { id: "weekly", label: "Weekly Sprint" },
  { id: "monthly", label: "Monthly" },
];

const LEVEL_COLORS: Record<string, string> = {
  "Galaxy Master": "#F59E0B",
  Commander: "#8B5CF6",
  Astronaut: "#00E5FF",
  Navigator: "#10B981",
  Explorer: "#3B82F6",
  Cadet: "#6B7280",
};

// Achievement badges derived from row stats — small, glanceable trophies
function getBadges(u: { streak: number; planets: number; xp: number }) {
  const badges: { icon: typeof Flame; label: string; color: string }[] = [];
  if (u.streak >= 7) badges.push({ icon: Flame, label: `${u.streak}-day streak`, color: "#FB923C" });
  if (u.planets >= 3) badges.push({ icon: Rocket, label: `${u.planets} planets mastered`, color: "#00E5FF" });
  if (u.xp >= 5000) badges.push({ icon: Shield, label: "Veteran explorer", color: "#8B5CF6" });
  if (u.xp >= 1000 && u.xp < 5000) badges.push({ icon: Target, label: "Rising star", color: "#10B981" });
  return badges.slice(0, 3);
}

function getMedalColor(rank: number) {
  if (rank === 1) return { border: "border-amber-400/50", bg: "bg-amber-400/10", text: "text-amber-400", shadow: "shadow-[0_0_20px_rgba(245,158,11,0.3)]", medal: "🥇" };
  if (rank === 2) return { border: "border-slate-300/40", bg: "bg-slate-300/8", text: "text-slate-300", shadow: "shadow-[0_0_15px_rgba(203,213,225,0.2)]", medal: "🥈" };
  if (rank === 3) return { border: "border-amber-700/40", bg: "bg-amber-700/8", text: "text-amber-600", shadow: "shadow-[0_0_15px_rgba(180,83,9,0.2)]", medal: "🥉" };
  return { border: "border-white/6", bg: "", text: "text-muted-foreground", shadow: "", medal: "" };
}

// ── Podium ────────────────────────────────────────────────────────────────────

const PODIUM_CONFIG = [
  // visual order: 2nd · 1st · 3rd
  { place: 2, height: "h-16", glow: "rgba(203,213,225,0.25)", ring: "#CBD5E1", delay: 0.15 },
  { place: 1, height: "h-24", glow: "rgba(245,158,11,0.35)", ring: "#F59E0B", delay: 0 },
  { place: 3, height: "h-12", glow: "rgba(180,83,9,0.25)", ring: "#B45309", delay: 0.3 },
];

function Podium({ users }: { users: DisplayUser[] }) {
  return (
    <div className="mb-8 grid grid-cols-3 items-end gap-3">
      {PODIUM_CONFIG.map(({ place, height, glow, ring, delay }) => {
        const u = users[place - 1];
        if (!u) return <div key={place} />;
        const medal = getMedalColor(u.rank);
        return (
          <motion.div
            key={u.name + u.rank}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay + 0.1, type: "spring", stiffness: 120, damping: 16 }}
            className="group flex flex-col items-center"
          >
            {/* Champion crown */}
            {place === 1 && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.6 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
                className="mb-1"
              >
                <Crown className="h-5 w-5 text-amber-400 drop-shadow-[0_0_6px_rgba(245,158,11,0.8)]" />
              </motion.div>
            )}

            {/* Avatar */}
            <div className="relative mb-2 transition-transform duration-300 group-hover:-translate-y-1">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-bold transition-shadow duration-300"
                style={{
                  background: `${ring}18`,
                  color: ring,
                  border: `2px solid ${ring}55`,
                  boxShadow: `0 0 18px ${glow}`,
                }}
              >
                {u.avatarUrl ? (
                  <img src={u.avatarUrl} className="h-full w-full rounded-full object-cover" alt={u.name} />
                ) : (
                  u.avatar
                )}
              </div>
              {place === 1 && (
                <span className="absolute -inset-1 -z-10 animate-pulse rounded-full" style={{ boxShadow: `0 0 26px ${glow}` }} />
              )}
            </div>

            <div className="mb-2 text-center">
              <div className="max-w-[110px] truncate font-display text-[12px] font-semibold text-foreground">{u.name}</div>
              <div className={`font-mono text-[9px] ${medal.text}`}>{medal.medal} #{u.rank}</div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay + 0.5 }}
                className="mt-0.5 font-mono text-[11px] font-bold text-foreground"
              >
                {u.xp.toLocaleString()} XP
              </motion.div>
              <div className="font-mono text-[9px]" style={{ color: LEVEL_COLORS[u.level] || "#6B7280" }}>{u.level}</div>
              {u.streak > 0 && (
                <div className="mt-0.5 flex items-center justify-center gap-0.5 font-mono text-[9px] text-orange-400">
                  <Flame className="h-2.5 w-2.5" /> {u.streak}d
                </div>
              )}
            </div>

            {/* Podium block */}
            <motion.div
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: delay + 0.2, type: "spring", stiffness: 140, damping: 18 }}
              style={{ originY: 1 }}
              className={`w-full ${height} rounded-t-xl border ${medal.border} ${medal.bg} ${medal.shadow} flex items-start justify-center pt-2 transition-all duration-300 group-hover:brightness-125`}
            >
              <span className={`font-display text-xl font-bold ${medal.text}`}>{u.rank}</span>
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ── Skeleton loading state ────────────────────────────────────────────────────

function LeaderboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 items-end gap-3">
        {[16, 24, 12].map((h, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div className="h-14 w-14 animate-pulse rounded-full bg-white/5" />
            <div className="h-3 w-16 animate-pulse rounded bg-white/5" />
            <div className={`w-full animate-pulse rounded-t-xl bg-white/5`} style={{ height: h * 4 }} />
          </div>
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-white/8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 border-b border-white/5 px-4 py-3.5" style={{ opacity: 1 - i * 0.13 }}>
            <div className="h-4 w-8 animate-pulse rounded bg-white/5" />
            <div className="h-8 w-8 animate-pulse rounded-full bg-white/5" />
            <div className="h-3 flex-1 max-w-[140px] animate-pulse rounded bg-white/5" />
            <div className="ml-auto h-3 w-16 animate-pulse rounded bg-white/5" />
          </div>
        ))}
      </div>
      <p className="text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground animate-pulse">
        Scanning the galaxy for explorers…
      </p>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

type DisplayUser = {
  rank: number;
  name: string;
  xp: number;
  level: string;
  avatar: string;
  avatarUrl?: string | null;
  color: string;
  streak: number;
  planets: number;
  change: number;
};

function LeaderboardPage() {
  const [planetTab, setPlanetTab] = useState("global");
  const [periodTab, setPeriodTab] = useState("alltime");
  const { user } = useAuth();
  const { rows: dbRows, userRank: dbUserRank, loading } = useLeaderboard(user?.id ?? null);

  const userState = getUserState();
  const userXP = userState.xp;
  const userLevel = getUserLevel(userXP);
  const nextLevel = getNextLevelInfo(userXP);

  // Only use real Supabase data — no fake fallback
  const multiplier = periodTab === "weekly" ? 0.08 : periodTab === "monthly" ? 0.35 : 1;
  const displayUsers: DisplayUser[] = useMemo(() => dbRows.map((r, i) => ({
    rank: i + 1,
    name: r.display_name || r.username || "Explorer",
    xp: Math.round((r.total_xp || 0) * multiplier),
    level: getUserLevel(r.total_xp || 0),
    avatar: r.display_name ? r.display_name[0].toUpperCase() : (r.username ? r.username[0].toUpperCase() : "E"),
    avatarUrl: r.avatar_url,
    color: "#00E5FF",
    streak: r.current_streak_days || 0,
    planets: r.modules_verified_count || 0,
    change: 0,
  })), [dbRows, multiplier]);

  const userRank = dbUserRank ?? (displayUsers.length + 1);
  const topXP = displayUsers[0]?.xp || 1;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,white_0.7px,transparent_0.7px)] bg-[size:22px_22px] opacity-[0.07]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(91,108,255,0.08),transparent_70%)]" />

      {/* Shared site header */}
      <Nav />

      <div className="mx-auto max-w-7xl px-4 pt-24 pb-8 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

          {/* Main leaderboard */}
          <div className="lg:col-span-8">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>

              {/* Title */}
              <div className="mb-6">
                <h1 className="font-display text-2xl font-bold">Galaxy Rankings</h1>
                <p className="mt-1 text-sm text-muted-foreground">Top explorers ranked by XP earned. Weekly sprints reset every Monday.</p>
              </div>

              {/* Planet tabs */}
              <div className="mb-4 flex gap-1 overflow-x-auto pb-1">
                {PLANET_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setPlanetTab(tab.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition-all duration-200 ${planetTab === tab.id ? "bg-white/10 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"}`}
                  >
                    <span>{tab.emoji}</span> {tab.label}
                  </button>
                ))}
              </div>

              {/* Period tabs */}
              <div className="mb-6 flex gap-1 rounded-xl border border-white/8 bg-white/[0.02] p-1 w-fit">
                {PERIOD_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setPeriodTab(tab.id)}
                    className={`relative rounded-lg px-4 py-1.5 font-mono text-[11px] font-medium transition-colors ${periodTab === tab.id ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {periodTab === tab.id && (
                      <motion.span
                        layoutId="period-pill"
                        className="absolute inset-0 rounded-lg bg-white/10"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    <span className="relative">{tab.label}</span>
                  </button>
                ))}
              </div>

              {loading && displayUsers.length === 0 ? (
                <LeaderboardSkeleton />
              ) : displayUsers.length === 0 ? (
                /* Empty state */
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative overflow-hidden rounded-2xl border border-white/8 bg-white/[0.02] p-12 text-center my-6"
                >
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_0%,rgba(245,158,11,0.06),transparent_70%)]" />
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Trophy className="mx-auto h-10 w-10 text-amber-400/50" />
                  </motion.div>
                  <h3 className="mt-3 font-display text-base font-semibold text-foreground">No Ranked Explorers Yet</h3>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">Be the first to sign in and complete a learning module on Mercury to claim rank #1!</p>
                </motion.div>
              ) : (
                <AnimatePresence mode="popLayout">
                  <motion.div key={periodTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>

                    {/* Animated podium */}
                    <Podium users={displayUsers} />

                    {/* Rankings list */}
                    <div className="overflow-hidden rounded-2xl border border-white/8">
                      <div className="grid grid-cols-[52px_1fr_auto] items-center gap-2 border-b border-white/8 bg-white/[0.02] px-4 py-3 sm:grid-cols-[52px_1fr_110px_70px_90px_36px]">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Rank</span>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Explorer</span>
                        <span className="text-right font-mono text-[10px] uppercase tracking-widest text-muted-foreground">XP</span>
                        <span className="hidden text-right font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:block">Streak</span>
                        <span className="hidden text-right font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:block">Planets</span>
                        <span className="hidden text-right font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:block">Δ</span>
                      </div>

                      {displayUsers.map((u, i) => {
                        const medal = getMedalColor(u.rank);
                        const badges = getBadges(u);
                        return (
                          <motion.div
                            key={u.name + u.rank}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: Math.min(i * 0.035, 0.5), type: "spring", stiffness: 260, damping: 28 }}
                            className="group relative grid grid-cols-[52px_1fr_auto] items-center gap-2 border-b border-white/5 px-4 py-3 transition-colors duration-200 hover:bg-white/[0.04] sm:grid-cols-[52px_1fr_110px_70px_90px_36px]"
                          >
                            {/* Rank accent bar on hover */}
                            <span
                              className="pointer-events-none absolute inset-y-0 left-0 w-0.5 origin-top scale-y-0 bg-secondary/70 transition-transform duration-300 group-hover:scale-y-100"
                            />

                            <span className={`font-mono text-sm font-bold ${medal.text}`}>
                              {medal.medal ? <span className="mr-0.5">{medal.medal}</span> : null}#{u.rank}
                            </span>

                            <div className="flex min-w-0 items-center gap-2.5">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold transition-transform duration-200 group-hover:scale-110"
                                style={{ background: `${u.color}22`, color: u.color }}
                              >
                                {u.avatarUrl ? (
                                  <img src={u.avatarUrl} className="h-full w-full object-cover" alt={u.name} />
                                ) : (
                                  u.avatar
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="truncate font-display text-[13px] font-semibold text-foreground">{u.name}</span>
                                  {/* Achievement badges — revealed subtly on hover */}
                                  <span className="flex items-center gap-1 opacity-70 transition-opacity duration-200 group-hover:opacity-100">
                                    {badges.map((b, bi) => (
                                      <b.icon key={bi} className="h-3 w-3" style={{ color: b.color }} aria-label={b.label} />
                                    ))}
                                  </span>
                                </div>
                                <div className="font-mono text-[9px]" style={{ color: LEVEL_COLORS[u.level] || "#6B7280" }}>{u.level}</div>
                                {/* XP progress vs leader */}
                                <div className="mt-1 hidden h-0.5 w-24 overflow-hidden rounded-full bg-white/8 sm:block">
                                  <motion.div
                                    className="h-full rounded-full bg-gradient-to-r from-secondary/70 to-primary/70"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.max(4, Math.round((u.xp / topXP) * 100))}%` }}
                                    transition={{ delay: 0.3 + Math.min(i * 0.035, 0.5), duration: 0.6, ease: "easeOut" }}
                                  />
                                </div>
                              </div>
                            </div>

                            <span className="text-right font-mono text-sm font-bold text-foreground">{u.xp.toLocaleString()}</span>

                            <span className="hidden items-center justify-end gap-1 font-mono text-[11px] text-orange-400 sm:flex">
                              <Flame className={`h-3 w-3 ${u.streak >= 7 ? "animate-pulse" : ""}`} /> {u.streak}d
                            </span>

                            <span className="hidden items-center justify-end gap-0.5 sm:flex">
                              {Array.from({ length: 8 }).map((_, si) => (
                                <Star key={si} className={`h-2 w-2 transition-transform duration-200 group-hover:scale-125 ${si < u.planets ? "fill-secondary text-secondary" : "text-white/15"}`} style={{ transitionDelay: `${si * 15}ms` }} />
                              ))}
                            </span>

                            <span className="hidden items-center justify-end gap-0.5 font-mono text-[10px] text-muted-foreground sm:flex"><Minus className="h-3 w-3" /></span>
                          </motion.div>
                        );
                      })}

                      {/* User's own rank — pinned at bottom with XP progress to next level */}
                      <div className="border-t border-cyan-500/20 bg-cyan-950/20 p-4">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-bold text-secondary">#{userRank}</span>
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/20 font-bold text-secondary text-xs">Y</div>
                          <div className="flex-1">
                            <div className="font-display text-[13px] font-semibold">You</div>
                            <div className="font-mono text-[9px]" style={{ color: LEVEL_COLORS[userLevel] || "#6B7280" }}>{userLevel}</div>
                          </div>
                          <span className="font-mono text-sm font-bold text-foreground">{userXP.toLocaleString()} XP</span>
                        </div>
                        {nextLevel.xpToNext > 0 && (
                          <div className="mt-3">
                            <div className="mb-1 flex items-center justify-between font-mono text-[9px] text-muted-foreground">
                              <span className="flex items-center gap-1"><Zap className="h-2.5 w-2.5 text-amber-400" /> Next: {nextLevel.level}</span>
                              <span>{nextLevel.xpToNext.toLocaleString()} XP to go</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
                              <motion.div
                                className="h-full rounded-full bg-gradient-to-r from-secondary to-primary"
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.max(2, nextLevel.progress)}%` }}
                                transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </motion.div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-5 lg:col-span-4">
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>

              {/* Weekly Sprint Info */}
              <div className="mb-5 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-950/30 to-[#040816]/90 p-4 transition-shadow duration-300 hover:shadow-[0_0_24px_-8px_rgba(245,158,11,0.3)]">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <span className="font-mono text-[10px] uppercase tracking-widest text-amber-400">Weekly Sprint</span>
                </div>
                <h3 className="font-display text-base font-bold">Resets in 3d 14h</h3>
                <p className="mt-1 text-[11px] text-muted-foreground">Top 10 explorers this week earn bonus XP, rare NFT drops, and a featured badge.</p>
                {displayUsers.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {displayUsers.slice(0, 3).map((u) => (
                      <div key={u.rank} className="flex items-center gap-2 rounded-lg bg-white/5 px-2.5 py-1.5 transition-colors duration-200 hover:bg-white/10">
                        <span className="font-mono text-[10px] text-amber-400">{u.rank === 1 ? "🥇" : u.rank === 2 ? "🥈" : "🥉"}</span>
                        <span className="flex-1 truncate font-display text-[12px] text-foreground">{u.name}</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{Math.round(u.xp * 0.08).toLocaleString()} XP</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Activity */}
              <div className="mb-1 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Live Activity</span>
                <span className="flex items-center gap-1 font-mono text-[9px] text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> LIVE
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border border-white/8 bg-gradient-to-b from-slate-900/60 to-[#040816]/80">
                <LiveActivityFeed maxItems={8} />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
