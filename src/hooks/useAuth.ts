/**
 * useAuth — Authentication state and actions
 *
 * This is now a thin wrapper around the AuthProvider context.
 * Kept for backward compatibility with components that import from here.
 *
 * Usage:
 *   const { user, session, loading, signInGoogle, signOut } = useAuth();
 */

import { useAuthContext, type AuthContextValue } from "@/components/AuthProvider";

export type AuthState = AuthContextValue;

export function useAuth(): AuthState {
  return useAuthContext();
}
