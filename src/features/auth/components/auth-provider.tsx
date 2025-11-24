"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { setLogoutHandler } from "@/lib/api/token-manager";
import { useAuthStore } from "@/features/auth/store/auth-store";

/**
 * AuthProvider component that sets up the logout handler with router access.
 * This ensures that when refresh token fails, user is redirected to login page.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    // Override the logout handler to include redirect
    setLogoutHandler(() => {
      clearSession();
      router.replace("/login");
    });
  }, [router, clearSession]);

  return <>{children}</>;
}
