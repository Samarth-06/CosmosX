import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X, LogOut, User, Zap } from "lucide-react";
import { useState, useEffect, memo } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getUserState, getUserLevel, type UserState } from "@/lib/user-store";
import { WalletConnectButton } from "@/features/achievements/WalletConnectButton";

/**
 * Top navigation items.
 * "Hub" and "Claim" have been intentionally removed — they are now accessible
 * as sections within the authenticated Dashboard experience. This keeps the
 * top nav clean and focused on the primary user journeys.
 */
const NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Learn", to: "/" },
  { label: "Marketplace", to: "/marketplace" },
  { label: "Docs", to: "/docs" },
  { label: "Community", to: "/community" },
  { label: "Leaderboard", to: "/leaderboard" },
] as const;

export default memo(function Nav() {
  const [open, setOpen] = useState(false);
  const [userState, setUserState] = useState<UserState | null>(null);
  const { user, signInGoogle, signOut } = useAuth();
  const routerState = useRouterState();

  // Close mobile menu on route change
  useEffect(() => {
    setOpen(false);
  }, [routerState.location.pathname]);

  useEffect(() => {
    setUserState(getUserState());
  }, []);

  const level = userState ? getUserLevel(userState.xp) : "Cadet";

  const handleAuthClick = async () => {
    if (user) {
      await signOut();
    } else {
      const { error } = await signInGoogle();
      if (error) {
        console.error("[CosmosX] Google auth error:", error);
      }
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="mx-auto mt-4 max-w-7xl px-4 pointer-events-auto">
        {/* ── Main nav bar ──────────────────────────────────────────── */}
        <nav className="glass flex items-center gap-2 rounded-full px-4 py-2.5 md:px-5 overflow-hidden">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0 mr-1">
            <div className="h-8 w-8 overflow-hidden relative rounded-full border border-white/10 bg-slate-950 shrink-0 flex items-center justify-center transition-all duration-300 shadow-[0_0_8px_rgba(6,182,212,0.1)] group-hover:border-cyan-500/30 group-hover:shadow-[0_0_12px_rgba(6,182,212,0.35)]">
              <img
                src="/logo.jpg"
                className="absolute w-[185%] h-[185%] max-w-none top-[-22%] left-[-42.5%] mix-blend-screen"
                style={{ clipPath: "inset(0% 0% 45% 0%)" }}
                alt="CosmosX Logo"
              />
            </div>
            <span className="font-display text-[15px] font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-cyan-400 hidden sm:block">
              Cosmos<span className="text-secondary group-hover:text-cyan-400">X</span>
            </span>
          </Link>

          {/* Desktop nav links — centered */}
          <ul className="hidden items-center gap-0.5 lg:flex flex-1 justify-center">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <Link
                  to={item.to}
                  activeProps={{ className: "bg-white/10 text-foreground" }}
                  className="rounded-full px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground whitespace-nowrap"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Right side actions */}
          <div className="flex items-center gap-2 ml-auto shrink-0">

            {/* XP pill — hidden below sm */}
            {userState && (
              <div className="hidden items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/5 px-2.5 py-1 text-[11px] font-mono text-amber-400 xl:inline-flex whitespace-nowrap">
                <Zap className="h-3 w-3 fill-current shrink-0" />
                <span>{level}</span>
              </div>
            )}

            {/* Auth button */}
            {user ? (
              <div className="hidden items-center gap-2 md:flex">
                {user.user_metadata?.avatar_url ? (
                  <img
                    src={user.user_metadata.avatar_url}
                    className="w-6 h-6 rounded-full border border-white/10 shrink-0"
                    alt="User Avatar"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full border border-white/10 bg-white/5 flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5 text-cyan-400" />
                  </div>
                )}
                <button
                  onClick={handleAuthClick}
                  className="rounded-full border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-[12px] font-medium text-muted-foreground hover:text-foreground transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3 h-3" />
                  <span className="hidden md:inline">Sign out</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleAuthClick}
                className="rounded-full bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 px-3 py-1.5 text-[12px] font-extrabold text-slate-950 shadow-[0_0_16px_rgba(6,182,212,0.4)] transition cursor-pointer whitespace-nowrap"
              >
                Sign in
              </button>
            )}

            {/* Wallet connect — fixed width container */}
            <div className="hidden md:block">
              <WalletConnectButton compact />
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setOpen((o) => !o)}
              className="rounded-full p-1.5 text-muted-foreground hover:bg-white/5 lg:hidden transition"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {/* ── Mobile dropdown ───────────────────────────────────────── */}
        {open && (
          <div className="glass-strong mt-2 rounded-2xl p-3 lg:hidden">
            <ul className="flex flex-col mb-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    activeProps={{ className: "bg-white/10 text-foreground" }}
                    className="block rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground transition"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Mobile auth + wallet */}
            <div className="border-t border-white/8 pt-3 space-y-2">
              {user && (
                <div className="flex items-center gap-2 px-1 mb-2">
                  {user.user_metadata?.avatar_url ? (
                    <img
                      src={user.user_metadata.avatar_url}
                      className="w-7 h-7 rounded-full border border-white/10"
                      alt="Avatar"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
                      <User className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                  )}
                  <span className="text-xs text-muted-foreground truncate">
                    {user.user_metadata?.full_name || user.email}
                  </span>
                </div>
              )}
              <WalletConnectButton />
              <button
                onClick={() => { void handleAuthClick(); setOpen(false); }}
                className={`w-full rounded-xl py-2 text-sm font-medium transition cursor-pointer ${
                  user
                    ? "bg-white/5 border border-white/10 text-muted-foreground hover:bg-white/10"
                    : "bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 font-bold"
                }`}
              >
                {user ? "Sign out" : "Sign in with Google"}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
});
