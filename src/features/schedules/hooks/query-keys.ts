import type { ClassScheduleListParams } from "../types";

export const scheduleQueryKeys = {
  all: ["schedules"] as const,
  lists: () => [...scheduleQueryKeys.all, "list"] as const,
  list: (params: ClassScheduleListParams) => [...scheduleQueryKeys.lists(), params] as const,
  details: () => [...scheduleQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...scheduleQueryKeys.details(), id] as const,
};
