import { useQuery } from "@tanstack/react-query";

import { getClassDetail } from "@/features/classes/api/classes";
import { classQueryKeys } from "@/features/classes/hooks/query-keys";
import type { ClassDetail } from "@/features/classes/types";

const fallbackKey = classQueryKeys.detail("__pending__");

export const useClassDetail = (id?: string) => {
  const queryKey = id ? classQueryKeys.detail(id) : fallbackKey;

  return useQuery<ClassDetail, Error>({
    queryKey,
    queryFn: () => {
      if (!id) {
        throw new Error("Class ID diperlukan");
      }
      return getClassDetail(id);
    },
    enabled: Boolean(id),
  });
};
