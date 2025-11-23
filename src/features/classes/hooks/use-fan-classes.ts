import { useQuery } from "@tanstack/react-query";

import { getClasses, type ClassListParams, type ClassListResponse } from "@/features/classes/api/classes";

const classQueryKeys = {
  list: (params: ClassListParams) => ["classes", "fan", params.fan_id, params] as const,
};

export const useFanClasses = (params: ClassListParams) =>
  useQuery<ClassListResponse, Error>({
    queryKey: classQueryKeys.list(params),
    queryFn: () => getClasses(params),
    enabled: Boolean(params.fan_id),
    placeholderData: (previousData) => previousData,
  });
