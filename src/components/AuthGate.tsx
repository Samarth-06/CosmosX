/**
 * AuthGate — Blocks content behind authentication
 *
 * Usage:
 *   <AuthGate>
 *     <ProtectedContent />
 *   </AuthGate>
 *
 * Shows a full-screen sign-in overlay if the user is not authenticated.
 * Renders children when authenticated.
 */

import { type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Globe, Rocket, Lock } from "lucide-react";
import { useAuthContext } from "./AuthProvider";

interface AuthGateProps {
  children: ReactNode;
}

export default function AuthGate({ children }: AuthGateProps) {
  const { user, loading, signInGoogle } = useAuthContext();

  // While checking auth state, show a minimal loading state
  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-[#02040a] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
        <p className="mt-4 font-mono text-[10px] text-cyan-400/60 uppercase tracking-widest">
          Verifying credentials...
        </p>
      </div>
    );
  }

  // Authenticated — render content
  if (user) {
    return <>{children}</>;
  }

  // Not authenticated — show sign-in gate
  return (
    <div className="fixed inset-0 z-50 bg-[#02040a] flex flex-col items-center justify-center p-4 overflow-hidden">
      {/* Starfield background dots */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,white_0.7px,transparent_0.7px)] bg-[size:22px_22px] opacity-[0.04]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-950/10 via-transparent to-purple-950/10" />

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-sm"
      >
        {/* Card */}
        <div className="border border-white/8 bg-slate-950/85 backdrop-blur-2xl rounded-3xl p-7 shadow-2xl flex flex-col items-center gap-6 overflow-hidden">
          {/* Top glow */}
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-500/40 to-transparent" />

          {/* Lock Icon */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/15 to-blue-600/10 border border-cyan-500/20 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.15)]">
            <Lock className="w-7 h-7 text-cyan-400" />
          </div>

          {/* Title */}
          <div className="text-center space-y-2">
            <h2 className="font-rushblade text-lg text-white tracking-widest uppercase">
              Authentication Required
            </h2>
            <p className="text-[11px] text-slate-400 font-mono leading-relaxed max-w-xs">
              Sign in to access CosmosX learning modules, track your progress across planets, and earn on-chain achievements.
            </p>
          </div>

          {/* Google Sign In Button */}
          <button
            onClick={async () => {
              const { error } = await signInGoogle();
              if (error) console.error("[CosmosX] Auth gate error:", error);
            }}
            className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl text-[12px] font-mono font-bold tracking-wider text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg hover:shadow-[0_0_25px_rgba(6,182,212,0.4)] cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            Sign in with Google
          </button>
        </div>

        {/* Back to home link */}
        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 hover:text-cyan-400 transition-colors"
          >
            <Rocket className="w-3 h-3" />
            <span>Back to Solar System</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
