import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getLmsPlatformClient } from "../services/supabaseClient.js";
import {
  clearStoredSessions,
  normalizeRole,
  profileFromCurrentAuth,
  readStoredSession,
  routeForRole,
  signInWithPassword,
  signOut as authSignOut,
  signUpStudent,
} from "../services/authService.js";

const LmsAuthContext = createContext(null);

export function LmsAuthProvider({ children }) {
  const [user, setUser] = useState(() => readStoredSession());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const verified = await profileFromCurrentAuth();
      setUser(verified);
      return verified;
    } catch (err) {
      setUser(null);
      clearStoredSessions();
      setError(err?.message || "Unable to verify session.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const client = getLmsPlatformClient();

    refreshProfile();

    const { data: subscription } = client.auth.onAuthStateChange((event) => {
      if (!active) return;
      if (event === "SIGNED_OUT") {
        clearStoredSessions();
        setUser(null);
        setLoading(false);
      } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        refreshProfile();
      }
    });

    return () => {
      active = false;
      subscription?.subscription?.unsubscribe?.();
    };
  }, [refreshProfile]);

  const signIn = useCallback(async (email, password) => {
    setError("");
    const profile = await signInWithPassword(email, password);
    setUser(profile);
    return profile;
  }, []);

  const signUp = useCallback(async (payload) => {
    setError("");
    const profile = await signUpStudent(payload);
    setUser(profile);
    return profile;
  }, []);

  const signOut = useCallback(async () => {
    await authSignOut();
    setUser(null);
  }, []);

  const value = {
    user,
    role: user ? normalizeRole(user.role) : null,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    refreshProfile,
    setUser,
    routeForRole: (profile = user) => routeForRole(profile),
  };

  return <LmsAuthContext.Provider value={value}>{children}</LmsAuthContext.Provider>;
}

export function useLmsAuth() {
  const ctx = useContext(LmsAuthContext);
  if (!ctx) throw new Error("useLmsAuth must be used inside LmsAuthProvider");
  return ctx;
}
