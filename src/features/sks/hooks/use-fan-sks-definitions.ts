import { useQuery } from "@tanstack/react-query";

import {
  getSksDefinitions,
  type SksDefinitionListParams,
  type SksDefinitionListResponse,
} from "@/features/sks/api/sks";

const sksQueryKeys = {
  definitions: (params: SksDefinitionListParams) => ["sks", "definitions", params.fan_id, params] as const,
};

export const useFanSksDefinitions = (params: SksDefinitionListParams) =>
  useQuery<SksDefinitionListResponse, Error>({
    queryKey: sksQueryKeys.definitions(params),
    queryFn: () => getSksDefinitions(params),
    enabled: Boolean(params.fan_id),
    placeholderData: (previousData) => previousData,
  });
