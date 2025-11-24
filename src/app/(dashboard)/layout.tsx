import type { ReactNode } from "react";

import { AuthGuard } from "@/features/auth/components/auth-guard";
import { AuthProvider } from "@/features/auth/components/auth-provider";
import { AppShell } from "@/components/layout/app-shell";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthProvider>
      <AuthGuard>
        <AppShell>{children}</AppShell>
      </AuthGuard>
    </AuthProvider>
  );
}
