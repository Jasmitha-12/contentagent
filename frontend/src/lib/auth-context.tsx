"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  api,
  clearStoredTokens,
  getStoredRefreshToken,
  getStoredToken,
  setStoredTokens,
} from "@/lib/api";
import {
  createGoogleProvider,
  formatFirebaseError,
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase";
import type { User, Workspace } from "@/types/api";

interface AuthContextValue {
  user: User | null;
  workspace: Workspace | null;
  loading: boolean;
  firebaseEnabled: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  register: (payload: {
    full_name: string;
    email: string;
    password: string;
    workspace_name?: string;
    creator_type?: string;
    country?: string;
    preferred_language?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseEnabled = isFirebaseConfigured();

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setWorkspace(null);
      setLoading(false);
      return;
    }
    try {
      const me = await api.me();
      setUser(me.user);
      setWorkspace(me.workspace);
    } catch {
      clearStoredTokens();
      setUser(null);
      setWorkspace(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const login = useCallback(async (email: string, password: string) => {
    if (isFirebaseConfigured()) {
      try {
        const auth = getFirebaseAuth();
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await cred.user.getIdToken();
        const res = await api.firebaseLogin({ id_token: idToken });
        setStoredTokens(res.access_token, res.refresh_token);
        setUser(res.user);
        setWorkspace(res.workspace);
        return;
      } catch (err) {
        throw new Error(formatFirebaseError(err));
      }
    }
    const res = await api.login({ email, password });
    setStoredTokens(res.access_token, res.refresh_token);
    setUser(res.user);
    setWorkspace(res.workspace);
  }, []);

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured()) {
      throw new Error("Firebase is not configured.");
    }
    try {
      const auth = getFirebaseAuth();
      const cred = await signInWithPopup(auth, createGoogleProvider());
      const idToken = await cred.user.getIdToken();
      const res = await api.firebaseLogin({
        id_token: idToken,
        full_name: cred.user.displayName || undefined,
      });
      setStoredTokens(res.access_token, res.refresh_token);
      setUser(res.user);
      setWorkspace(res.workspace);
    } catch (err) {
      throw new Error(formatFirebaseError(err));
    }
  }, []);

  const register = useCallback(
    async (payload: {
      full_name: string;
      email: string;
      password: string;
      workspace_name?: string;
      creator_type?: string;
      country?: string;
      preferred_language?: string;
    }) => {
      if (isFirebaseConfigured()) {
        try {
          const auth = getFirebaseAuth();
          const cred = await createUserWithEmailAndPassword(
            auth,
            payload.email,
            payload.password
          );
          if (payload.full_name.trim()) {
            await updateProfile(cred.user, { displayName: payload.full_name.trim() });
          }
          const idToken = await cred.user.getIdToken(true);
          const res = await api.firebaseLogin({
            id_token: idToken,
            full_name: payload.full_name,
            workspace_name: payload.workspace_name,
            country: payload.country,
            preferred_language: payload.preferred_language,
          });
          setStoredTokens(res.access_token, res.refresh_token);
          setUser(res.user);
          setWorkspace(res.workspace);
          return;
        } catch (err) {
          throw new Error(formatFirebaseError(err));
        }
      }
      const res = await api.register(payload);
      setStoredTokens(res.access_token, res.refresh_token);
      setUser(res.user);
      setWorkspace(res.workspace);
    },
    []
  );

  const logout = useCallback(() => {
    const refreshTok = getStoredRefreshToken();
    const accessTok = getStoredToken();
    if (accessTok) {
      void api.logout(refreshTok).catch(() => {
        // Best-effort backend revocation; always clear local state
      });
    }
    if (isFirebaseConfigured()) {
      try {
        void signOut(getFirebaseAuth());
      } catch {
        // ignore if already signed out
      }
    }
    clearStoredTokens();
    setUser(null);
    setWorkspace(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        workspace,
        loading,
        firebaseEnabled,
        login,
        loginWithGoogle,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
