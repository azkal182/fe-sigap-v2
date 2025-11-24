import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getClassSchedules } from "../api/schedules";
import { scheduleQueryKeys } from "./query-keys";
import type { ClassScheduleListParams, ClassScheduleListResponse } from "../types";

export const useScheduleList = (
  params: ClassScheduleListParams = {},
  options?: Omit<UseQueryOptions<ClassScheduleListResponse, Error>, "queryKey" | "queryFn">,
) =>
  useQuery<ClassScheduleListResponse, Error>({
    queryKey: scheduleQueryKeys.list(params),
    queryFn: () => getClassSchedules(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
