import type { ClassListParams, ClassScheduleListParams } from "@/features/classes/api/classes";

export const classQueryKeys = {
  all: ["classes"] as const,
  list: (params: ClassListParams) => ["classes", "list", params] as const,
  detail: (id: string) => ["classes", "detail", id] as const,
  schedules: (params: ClassScheduleListParams) => ["classes", "schedules", params] as const,
};
