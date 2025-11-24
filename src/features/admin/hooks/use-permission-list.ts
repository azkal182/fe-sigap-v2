import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getPermissions } from "../api/roles";
import { permissionQueryKeys } from "./query-keys";
import type { PermissionListResponse } from "../types";

export const usePermissionList = (
  params?: Record<string, unknown>,
  options?: Omit<UseQueryOptions<PermissionListResponse, Error>, "queryKey" | "queryFn">,
) =>
  useQuery<PermissionListResponse, Error>({
    queryKey: permissionQueryKeys.list(params),
    queryFn: () => getPermissions(params),
    ...options,
  });
