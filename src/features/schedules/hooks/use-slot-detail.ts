import { useQuery } from "@tanstack/react-query";
import { getScheduleSlotDetail } from "../api/slots";
import { slotQueryKeys } from "./slot-query-keys";
import type { ScheduleSlot } from "../types";

export const useSlotDetail = (id?: string) =>
  useQuery<ScheduleSlot, Error>({
    queryKey: slotQueryKeys.detail(id ?? "unknown"),
    queryFn: () => {
      if (!id) {
        throw new Error("Slot ID tidak tersedia");
      }
      return getScheduleSlotDetail(id);
    },
    enabled: Boolean(id),
  });
