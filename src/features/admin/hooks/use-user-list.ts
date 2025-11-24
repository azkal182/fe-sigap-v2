import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { getUsers } from "../api/users";
import { userQueryKeys } from "./query-keys";
import type { UserListParams, UserListResponse } from "../types";

export const useUserList = (
  params: UserListParams = {},
  options?: Omit<UseQueryOptions<UserListResponse, Error>, "queryKey" | "queryFn">,
) =>
  useQuery<UserListResponse, Error>({
    queryKey: userQueryKeys.list(params),
    queryFn: () => getUsers(params),
    placeholderData: (previousData) => previousData,
    ...options,
  });
