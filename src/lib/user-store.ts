// ═══════════════════════════════════════════════
// CosmosX — Global User / Gamification Store
// ═══════════════════════════════════════════════

export type UserLevel =
  | "Cadet"
  | "Explorer"
  | "Navigator"
  | "Astronaut"
  | "Commander"
  | "Galaxy Master";

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji
  planet: string;
  earnedAt?: number; // timestamp ms
}

export interface ActivityItem {
  id: string;
  user: string;
  action: string;
  planet: string;
  badge?: string;
  timestamp: number;
}

export interface UserState {
  xp: number;
  streak: number;
  lastLoginDate: string; // ISO date YYYY-MM-DD
  completedPlanets: string[];
  earnedBadgeIds: string[];
  planetProgress: Record<string, number>; // planet id -> % 0-100
  activityDates: string[]; // ISO dates of active days (last 30)
  recentActivity: ActivityItem[];
  lastVisitedPlanet?: string; // Last planet route accessed by user
}

// ── Level thresholds ─────────────────────────
export const LEVEL_THRESHOLDS: Record<UserLevel, number> = {
  Cadet: 0,
  Explorer: 500,
  Navigator: 2000,
  Astronaut: 5000,
  Commander: 10000,
  "Galaxy Master": 25000,
};

export const LEVELS: UserLevel[] = [
  "Cadet",
  "Explorer",
  "Navigator",
  "Astronaut",
  "Commander",
  "Galaxy Master",
];

// ── All badges ────────────────────────────────
export const ALL_BADGES: Badge[] = [
  {
    id: "first_block",
    name: "First Block",
    description: "Complete Module 01 on Mercury",
    icon: "🏅",
    planet: "mercury",
  },
  {
    id: "ledger_sentinel",
    name: "Ledger Sentinel",
    description: "Exposed centralized database fail points and mapped direct barter paths.",
    icon: "🛡️",
    planet: "mercury",
  },
  {
    id: "crypto_auditor",
    name: "Cryptographic Auditor",
    description: "Audited transaction logs and double-spend sequences using hash fingerprints.",
    icon: "⚡",
    planet: "mercury",
  },
  {
    id: "consensus_builder",
    name: "Consensus Builder",
    description: "Successfully resolved replication conflicts and network consensus forks.",
    icon: "📦",
    planet: "mercury",
  },
  {
    id: "integrity_guardian",
    name: "Integrity Guardian",
    description: "Unmasked malicious block hashes and validated state roots under pressure.",
    icon: "🔑",
    planet: "mercury",
  },
  {
    id: "chain_link",
    name: "Genesis Chainlink",
    description: "Constructed valid cryptographic block pointers back to the genesis block.",
    icon: "🔗",
    planet: "mercury",
  },
  {
    id: "dist_marshal",
    name: "Distributed Marshal",
    description: "Routed transaction flows across peer-to-peer state channels.",
    icon: "🪐",
    planet: "mercury",
  },
  {
    id: "val_general",
    name: "Validator General",
    description: "Reached strict quorums and consensus bounds on transactions validator logs.",
    icon: "⚖️",
    planet: "mercury",
  },
  {
    id: "oracle_master",
    name: "Oracle Master",
    description: "Integrated secure external data oracle networks and completed the orbital path.",
    icon: "🔮",
    planet: "mercury",
  },
  {
    id: "hash_cracker",
    name: "Hash Cracker",
    description: "Solve all Venus cryptography challenges",
    icon: "🔐",
    planet: "venus",
  },
  {
    id: "consensus_king",
    name: "Consensus King",
    description: "Complete Earth's consensus simulator",
    icon: "⚡",
    planet: "earth",
  },
  {
    id: "gas_guru",
    name: "Gas Guru",
    description: "Complete Mars with optimal fee management",
    icon: "⛽",
    planet: "mars",
  },
  {
    id: "contract_deployer",
    name: "Contract Deployer",
    description: "Deploy your first Soroban contract on Jupiter",
    icon: "🤖",
    planet: "jupiter",
  },
  {
    id: "token_forge",
    name: "Token Forge",
    description: "Issue a custom token on Saturn",
    icon: "🪙",
    planet: "saturn",
  },
  {
    id: "nft_pioneer",
    name: "NFT Pioneer",
    description: "Mint your first NFT on Uranus",
    icon: "💎",
    planet: "uranus",
  },
  {
    id: "mainnet_launch",
    name: "Mainnet Launch",
    description: "Execute a real Stellar transaction",
    icon: "🚀",
    planet: "neptune",
  },
  {
    id: "galaxy_master",
    name: "Galaxy Master",
    description: "Complete all 8 planets",
    icon: "🌌",
    planet: "all",
  },
  {
    id: "speed_demon",
    name: "Speed Demon",
    description: "Top 10% on any timed challenge",
    icon: "🏆",
    planet: "any",
  },
  {
    id: "mercury_graduate",
    name: "Mercury Graduate",
    description: "Complete all 8 Mercury modules + escape room",
    icon: "🎓",
    planet: "mercury",
  },
  {
    id: "streak_7",
    name: "Week Warrior",
    description: "Maintain a 7-day learning streak",
    icon: "🔥",
    planet: "any",
  },
];

// ── Leaderboard & Activity (real data comes from Supabase) ───────────────
export const LEADERBOARD_USERS: { rank: number; name: string; xp: number; level: UserLevel; streak: number; planets: number; avatar: string; color: string }[] = [];
export const SIMULATED_ACTIVITY: ActivityItem[] = [];

// ── Storage key ───────────────────────────────
const STORAGE_KEY = "cosmosx_user_state_v1";

// ── Default state ─────────────────────────────
const DEFAULT_STATE: UserState = {
  xp: 0,
  streak: 0,
  lastLoginDate: "",
  completedPlanets: [],
  earnedBadgeIds: [],
  planetProgress: {
    mercury: 0,
    venus: 0,
    earth: 0,
    mars: 0,
    jupiter: 0,
    saturn: 0,
    uranus: 0,
    neptune: 0,
  },
  activityDates: [],
  recentActivity: [],
};

// ── Read / Write ──────────────────────────────
export function getUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    return { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

function saveUserState(state: UserState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* silent */
  }
}

// ── Helpers ───────────────────────────────────
export function getUserLevel(xp: number): UserLevel {
  let level: UserLevel = "Cadet";
  for (const [lvl, threshold] of Object.entries(LEVEL_THRESHOLDS)) {
    if (xp >= threshold) level = lvl as UserLevel;
  }
  return level;
}

export function getNextLevelInfo(xp: number): { level: UserLevel; xpNeeded: number; xpToNext: number; progress: number } {
  const currentLevel = getUserLevel(xp);
  const currentIdx = LEVELS.indexOf(currentLevel);
  const nextLevel = LEVELS[currentIdx + 1] as UserLevel | undefined;
  if (!nextLevel) {
    return { level: currentLevel, xpNeeded: LEVEL_THRESHOLDS["Galaxy Master"], xpToNext: 0, progress: 100 };
  }
  const currentThreshold = LEVEL_THRESHOLDS[currentLevel];
  const nextThreshold = LEVEL_THRESHOLDS[nextLevel];
  const xpInRange = xp - currentThreshold;
  const rangeSize = nextThreshold - currentThreshold;
  return {
    level: nextLevel,
    xpNeeded: nextThreshold,
    xpToNext: nextThreshold - xp,
    progress: Math.round((xpInRange / rangeSize) * 100),
  };
}

export function awardXP(amount: number): UserState {
  const state = getUserState();
  state.xp += amount;
  // Update streak
  const today = new Date().toISOString().split("T")[0];
  if (!state.activityDates.includes(today)) {
    state.activityDates = [...state.activityDates.slice(-29), today];
  }
  if (state.lastLoginDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    state.streak = state.lastLoginDate === yesterday ? state.streak + 1 : 1;
    state.lastLoginDate = today;
  }
  saveUserState(state);
  return state;
}

export function awardBadge(badgeId: string): UserState {
  const state = getUserState();
  if (!state.earnedBadgeIds.includes(badgeId)) {
    state.earnedBadgeIds = [...state.earnedBadgeIds, badgeId];
    const badge = ALL_BADGES.find((b) => b.id === badgeId);
    if (badge) {
      const activity: ActivityItem = {
        id: `act_${Date.now()}`,
        user: "You",
        action: "earned",
        planet: badge.planet,
        badge: `${badge.name} ${badge.icon}`,
        timestamp: Date.now(),
      };
      state.recentActivity = [activity, ...state.recentActivity.slice(0, 9)];
    }
  }
  saveUserState(state);
  return state;
}

export function updatePlanetProgress(planetId: string, progress: number): void {
  const state = getUserState();
  state.planetProgress = { ...state.planetProgress, [planetId]: Math.min(100, progress) };
  if (progress >= 100 && !state.completedPlanets.includes(planetId)) {
    state.completedPlanets = [...state.completedPlanets, planetId];
  }
  saveUserState(state);
}

export function getTotalXP(): number {
  return getUserState().xp;
}

export function getEarnedBadges(): Badge[] {
  const { earnedBadgeIds } = getUserState();
  return ALL_BADGES.filter((b) => earnedBadgeIds.includes(b.id));
}

export function getLockedBadges(): Badge[] {
  const { earnedBadgeIds } = getUserState();
  return ALL_BADGES.filter((b) => !earnedBadgeIds.includes(b.id));
}

export const PLANET_METADATA: Record<string, { id: string; name: string; topic: string; route: string; tagline: string }> = {
  mercury: { id: "mercury", name: "Mercury", topic: "Why Does Blockchain Exist?", route: "/planets/mercury", tagline: "Audit centralized command routing & single points of failure." },
  venus: { id: "venus", name: "Venus", topic: "Cryptography & Keys", route: "/planets/venus", tagline: "See the SHA-256 avalanche effect live on Venus — no setup required." },
  earth: { id: "earth", name: "Earth", topic: "Consensus & Networks", route: "/planets/earth", tagline: "Explore Byzantine fault tolerance & quorum slices." },
  mars: { id: "mars", name: "Mars", topic: "Smart Contracts & Execution", route: "/planets/mars", tagline: "Audit gas fees, state changes & execution gates." },
  jupiter: { id: "jupiter", name: "Jupiter", topic: "Scalability & Layer 2", route: "/planets/jupiter", tagline: "Master rollups, state channels & throughput." },
  saturn: { id: "saturn", name: "Saturn", topic: "DeFi & Liquidity Pools", route: "/planets/saturn", tagline: "Forge custom tokens and automated market makers." },
  uranus: { id: "uranus", name: "Uranus", topic: "Cross-Chain & Bridges", route: "/planets/uranus", tagline: "Inspect cryptographic proofs & atomic swaps." },
  neptune: { id: "neptune", name: "Neptune", topic: "Stellar Mainnet Launch", route: "/planets/neptune", tagline: "Execute real transactions on Stellar Mainnet." },
};

export function getUserRank(xp: number): string {
  const allXP = LEADERBOARD_USERS.map((u) => u.xp);
  if (!allXP.includes(xp)) allXP.push(xp);
  allXP.sort((a, b) => b - a);
  const rankIndex = allXP.indexOf(xp) + 1;
  return `#${rankIndex}`;
}

export function getOngoingPlanetInfo(userState: UserState): { id: string; name: string; topic: string; route: string; tagline: string; isOngoing: boolean } {
  // If user has a last visited planet route recorded
  if (userState.lastVisitedPlanet && PLANET_METADATA[userState.lastVisitedPlanet]) {
    const info = PLANET_METADATA[userState.lastVisitedPlanet];
    return { ...info, isOngoing: true };
  }
  // Otherwise find first uncompleted planet in sequence
  const planetKeys = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"];
  for (const p of planetKeys) {
    if (!userState.completedPlanets.includes(p)) {
      return { ...PLANET_METADATA[p], isOngoing: (userState.planetProgress[p] || 0) > 0 };
    }
  }
  // Fallback to mercury or neptune
  return { ...PLANET_METADATA["mercury"], isOngoing: false };
}

export function setLastVisitedPlanet(planetId: string): void {
  const state = getUserState();
  if (PLANET_METADATA[planetId]) {
    state.lastVisitedPlanet = planetId;
    saveUserState(state);
  }
}

export function formatTimeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// Legacy seedDemoState — deprecated in favor of real Supabase authentication
export function seedDemoState(): void {
  // No-op: Real user progress is managed via Supabase
}
