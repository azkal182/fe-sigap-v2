import { useQuery } from "@tanstack/react-query";

import { getClasses, type ClassListParams, type ClassListResponse } from "@/features/classes/api/classes";
import { classQueryKeys } from "@/features/classes/hooks/query-keys";

type UseClassListOptions = {
  enabled?: boolean;
};

export const useClassList = (params: ClassListParams, options?: UseClassListOptions) =>
  useQuery<ClassListResponse, Error>({
    queryKey: classQueryKeys.list(params),
    queryFn: () => getClasses(params),
    placeholderData: (previousData) => previousData,
    enabled: options?.enabled ?? true,
  });
