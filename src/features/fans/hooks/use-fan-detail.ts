import { useQuery } from "@tanstack/react-query";

import { getFanDetail } from "@/features/fans/api/fans";
import { fanQueryKeys } from "@/features/fans/hooks/query-keys";
import type { Fan } from "@/features/fans/types";

export const useFanDetail = (id?: string) =>
  useQuery<Fan, Error>({
    queryKey: fanQueryKeys.detail(id ?? "unknown"),
    queryFn: () => {
      if (!id) {
        throw new Error("Fan ID tidak tersedia");
      }
      return getFanDetail(id);
    },
    enabled: Boolean(id),
  });
