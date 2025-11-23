import { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AlertTriangleIcon, RotateCwIcon } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onRetry?: () => void;
  icon?: ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Terjadi kesalahan",
  description = "Silakan coba lagi beberapa saat lagi.",
  actionLabel = "Coba lagi",
  onRetry,
  icon,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[280px] flex-col items-center justify-center gap-4 rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center",
        className,
      )}
    >
      <div className="text-destructive">
        {icon ?? <AlertTriangleIcon className="size-8" />}
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
      {onRetry && (
        <Button variant="outline" onClick={onRetry} className="gap-2">
          <RotateCwIcon className="size-4" />
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
