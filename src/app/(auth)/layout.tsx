import type { ReactNode } from "react";

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="w-full max-w-md">{children}</div>
        <p className="mt-10 text-center text-sm text-white/70">
          SIGAP © {new Date().getFullYear()} • Pondok Pesantren Digital
        </p>
      </div>
    </div>
  );
}
