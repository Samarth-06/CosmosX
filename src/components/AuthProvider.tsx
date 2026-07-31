/**
 * AuthProvider — Global authentication context for CosmosX
 *
 * Wraps the app and provides auth state to all components via React Context.
 * Uses Supabase onAuthStateChange for reactive session tracking.
 * On login: auto-updates streak and last-active timestamp.
 */

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { updateStreak, touchLastActive } from "@/lib/supabase-queries";

export interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isConfigured: boolean;

  signInGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuthContext must be used within <AuthProvider>");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    // Load initial session
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);

      // Auto-update streak on initial load if user exists
      if (data.session?.user) {
        updateStreak(data.session.user.id).catch(() => {});
        touchLastActive(data.session.user.id).catch(() => {});
      }
    });

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      setLoading(false);

      // On sign-in, update streak and activity
      if (sess?.user) {
        updateStreak(sess.user.id).catch(() => {});
        touchLastActive(sess.user.id).catch(() => {});
      }
    });

    return () => subscription.unsubscribe();
  }, [configured]);

  const signInGoogle = useCallback(async () => {
    try {
      const redirectUrl =
        import.meta.env.VITE_AUTH_REDIRECT_URL ||
        (typeof window !== "undefined"
          ? `${window.location.origin}${window.location.pathname}`
          : undefined);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      });
      if (error) return { error: error.message };
      return { error: null };
    } catch (err: any) {
      return { error: err.message || "Google auth failed" };
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, session, loading, isConfigured: configured, signInGoogle, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}
