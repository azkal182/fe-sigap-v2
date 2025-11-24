"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  setAccessTokenProvider,
  setRefreshHandler,
} from "@/lib/api/token-manager";
import {
  AUTH_COOKIE_MAX_AGE_SECONDS,
  AUTH_COOKIE_NAME,
} from "@/lib/constants";
import type { AuthResponse, UserProfile } from "@/features/auth/types";
import { authApi } from "@/features/auth/api/auth";

type AuthState = {
  user: UserProfile | null;
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: string | null;
  initialized: boolean;
  setSession: (payload: AuthResponse) => void;
  setUser: (user: UserProfile | null) => void;
  setInitialized: (value: boolean) => void;
  clearSession: () => void;
  refreshSession: () => Promise<string | null>;
};

const STORAGE_KEY = "sigap-auth";

const storage = createJSONStorage(() => localStorage);

const setAuthCookie = (isAuthenticated: boolean) => {
  if (typeof document === "undefined") return;

  if (isAuthenticated) {
    document.cookie = `${AUTH_COOKIE_NAME}=1; path=/; max-age=${AUTH_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  } else {
    document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      initialized: false,
      setSession: (payload) =>
        set(() => {
          setAuthCookie(true);
          return {
            user: payload.user,
            accessToken: payload.access_token,
            refreshToken: payload.refresh_token,
            expiresAt: payload.expires_at,
            initialized: true,
          };
        }),
      setUser: (user) => set({ user }),
      setInitialized: (value) => set({ initialized: value }),
      clearSession: () =>
        set(() => {
          setAuthCookie(false);
          return {
            user: null,
            accessToken: null,
            refreshToken: null,
            expiresAt: null,
            initialized: true,
          };
        }),
      refreshSession: async () => {
        const refreshToken = get().refreshToken;
        if (!refreshToken) {
          return null;
        }

        try {
          const result = await authApi.refresh({ refresh_token: refreshToken });
          set(() => {
            setAuthCookie(true);
            return {
              user: result.user,
              accessToken: result.access_token,
              refreshToken: result.refresh_token,
              expiresAt: result.expires_at,
              initialized: true,
            };
          });

          return result.access_token;
        } catch (error) {
          console.error("Failed to refresh session", error);
          set(() => {
            setAuthCookie(false);
            return {
              user: null,
              accessToken: null,
              refreshToken: null,
              expiresAt: null,
              initialized: true,
            };
          });
          return null;
        }
      },
    }),
    {
      name: STORAGE_KEY,
      storage,
      version: 1,
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expiresAt: state.expiresAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        state.initialized = true;
      },
    },
  ),
);

setAccessTokenProvider(() => useAuthStore.getState().accessToken);
setRefreshHandler(() => useAuthStore.getState().refreshSession());
// Note: setLogoutHandler is now set in AuthProvider component to have access to router
