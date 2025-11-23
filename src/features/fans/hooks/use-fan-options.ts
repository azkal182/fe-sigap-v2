import { useQuery } from "@tanstack/react-query";

import { getFans } from "@/features/fans/api/fans";
import type { FanListResponse } from "@/features/fans/api/fans";

const FAN_OPTION_PAGE_SIZE = 200;

type FanOptionParams = {
  dormitoryId?: string;
  enabled?: boolean;
};

export const useFanOptions = ({ dormitoryId, enabled = true }: FanOptionParams = {}) =>
  useQuery<FanListResponse, Error>({
    queryKey: ["fans", "options", dormitoryId ?? "all"],
    queryFn: () =>
      getFans({
        page: 1,
        page_size: FAN_OPTION_PAGE_SIZE,
        dormitory_id: dormitoryId,
      }),
    staleTime: 1000 * 60 * 5,
    enabled,
  });
