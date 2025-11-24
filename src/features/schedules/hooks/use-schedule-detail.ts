import { useQuery } from "@tanstack/react-query";
import { getClassScheduleDetail } from "../api/schedules";
import { scheduleQueryKeys } from "./query-keys";
import type { ClassSchedule } from "../types";

export const useScheduleDetail = (id?: string) =>
  useQuery<ClassSchedule, Error>({
    queryKey: scheduleQueryKeys.detail(id ?? "unknown"),
    queryFn: () => {
      if (!id) {
        throw new Error("Schedule ID tidak tersedia");
      }
      return getClassScheduleDetail(id);
    },
    enabled: Boolean(id),
  });
