"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Dashboard segment error:", error);
  }, [error]);

  return (
    <div className="p-8">
      <ErrorState
        title="Tidak dapat memuat dashboard"
        description="Terjadi kesalahan saat memuat data dashboard. Coba muat ulang untuk melanjutkan."
        onRetry={reset}
        actionLabel="Coba lagi"
      />
      <div className="mt-6 flex justify-center">
        <Button variant="link" onClick={reset}>
          Muat ulang halaman
        </Button>
      </div>
    </div>
  );
}
