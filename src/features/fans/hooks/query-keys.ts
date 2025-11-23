import type { FanListParams } from "@/features/fans/api/fans";

export const fanQueryKeys = {
  all: ["fans"] as const,
  list: (params: FanListParams) => ["fans", "list", params] as const,
  detail: (id: string) => ["fans", "detail", id] as const,
};
