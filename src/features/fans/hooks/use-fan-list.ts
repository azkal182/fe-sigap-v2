import { useQuery } from "@tanstack/react-query";

import { getFans, type FanListParams, type FanListResponse } from "@/features/fans/api/fans";
import { fanQueryKeys } from "@/features/fans/hooks/query-keys";

export const useFanList = (params: FanListParams) =>
  useQuery<FanListResponse, Error>({
    queryKey: fanQueryKeys.list(params),
    queryFn: () => getFans(params),
    placeholderData: (previousData) => previousData,
  });
