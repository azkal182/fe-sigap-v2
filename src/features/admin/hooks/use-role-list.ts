import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getRoles } from "../api/roles";
import { roleQueryKeys } from "./query-keys";
import type { RoleListParams, RoleListResponse } from "../types";

export const useRoleList = (
  params: RoleListParams = {},
  options?: Omit<UseQueryOptions<RoleListResponse, Error>, "queryKey" | "queryFn">,
) =>
  useQuery<RoleListResponse, Error>({
    queryKey: roleQueryKeys.list(params),
    queryFn: () => getRoles(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
