import type { ScheduleSlotListParams } from "../types";

export const slotQueryKeys = {
  all: ["schedule-slots"] as const,
  lists: () => [...slotQueryKeys.all, "list"] as const,
  list: (params: ScheduleSlotListParams) => [...slotQueryKeys.lists(), params] as const,
  details: () => [...slotQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...slotQueryKeys.details(), id] as const,
};
