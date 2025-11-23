"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary caught:", error);
  }, [error]);

  return (
    <html>
      <body className="min-h-screen bg-background">
        <main className="container flex min-h-screen items-center justify-center py-16">
          <ErrorState
            title="Oops! Ada kendala"
            description="Terjadi kesalahan tak terduga pada aplikasi. Coba muat ulang atau kembali ke dashboard."
            onRetry={reset}
            actionLabel="Muat ulang"
          />
          <div className="mt-6 flex justify-center">
            <Button asChild>
              <Link href="/dashboard">Kembali ke Dashboard</Link>
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
