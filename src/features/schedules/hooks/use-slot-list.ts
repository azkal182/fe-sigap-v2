import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getScheduleSlots } from "../api/slots";
import { slotQueryKeys } from "./slot-query-keys";
import type { ScheduleSlotListParams, ScheduleSlotListResponse } from "../types";

export const useSlotList = (
  params: ScheduleSlotListParams = {},
  options?: Omit<UseQueryOptions<ScheduleSlotListResponse, Error>, "queryKey" | "queryFn">,
) =>
  useQuery<ScheduleSlotListResponse, Error>({
    queryKey: slotQueryKeys.list(params),
    queryFn: () => getScheduleSlots(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
