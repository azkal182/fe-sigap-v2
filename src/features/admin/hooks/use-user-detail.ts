import { useQuery } from "@tanstack/react-query";
import { getUserDetail } from "../api/users";
import { userQueryKeys } from "./query-keys";
import type { User } from "../types";

export const useUserDetail = (id?: string) =>
  useQuery<User, Error>({
    queryKey: userQueryKeys.detail(id ?? "unknown"),
    queryFn: () => {
      if (!id) {
        throw new Error("User ID tidak tersedia");
      }
      return getUserDetail(id);
    },
    enabled: Boolean(id),
  });
