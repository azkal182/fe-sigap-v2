import type { DormitoryListParams } from "@/features/dormitories/api/dormitories";

export const dormitoryQueryKeys = {
  all: ["dormitories"] as const,
  list: (params: DormitoryListParams) =>
    ["dormitories", "list", params] as const,
  detail: (id: string) => ["dormitories", "detail", id] as const,
};
