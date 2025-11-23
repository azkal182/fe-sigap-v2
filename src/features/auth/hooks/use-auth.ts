"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { authApi } from "@/features/auth/api/auth";
import { useAuthStore } from "@/features/auth/store/auth-store";
import type { LoginPayload, RegisterPayload, UserProfile } from "@/features/auth/types";

const CURRENT_USER_QUERY_KEY = ["auth", "me"] as const;
const DASHBOARD_PATH = "/dashboard";
const LOGIN_PATH = "/login";

export const useCurrentUser = (): UseQueryResult<UserProfile> => {
  const { initialized, accessToken, setUser, clearSession } = useAuthStore();

  const result = useQuery<UserProfile, Error>({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: authApi.me,
    enabled: initialized && Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (result.data) {
      setUser(result.data);
    }
  }, [result.data, setUser]);

  useEffect(() => {
    if (result.error) {
      clearSession();
    }
  }, [result.error, clearSession]);

  return result;
};

export const useAuth = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { setSession, clearSession } = useAuthStore();

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: (data) => {
      setSession(data);
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      toast.success("Selamat datang kembali");
      router.replace(DASHBOARD_PATH);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : "Gagal masuk, periksa kredensial";
      toast.error(message);
    },
  });

  const registerMutation = useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
    onSuccess: (data) => {
      setSession(data);
      queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      toast.success("Registrasi berhasil");
      router.replace(DASHBOARD_PATH);
    },
    onError: (error: unknown) => {
      const message =
        error instanceof Error ? error.message : "Registrasi gagal, coba lagi";
      toast.error(message);
    },
  });

  const logout = useCallback(() => {
    clearSession();
    queryClient.removeQueries({ queryKey: CURRENT_USER_QUERY_KEY });
    router.replace(LOGIN_PATH);
  }, [clearSession, queryClient, router]);

  return {
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
  };
};

export const authQueryKeys = {
  currentUser: CURRENT_USER_QUERY_KEY,
};
