import { useQuery } from "@tanstack/react-query";
import { getRoleDetail } from "../api/roles";
import { roleQueryKeys } from "./query-keys";
import type { Role } from "../types";

export const useRoleDetail = (id?: string) =>
  useQuery<Role, Error>({
    queryKey: roleQueryKeys.detail(id ?? "unknown"),
    queryFn: () => {
      if (!id) {
        throw new Error("Role ID tidak tersedia");
      }
      return getRoleDetail(id);
    },
    enabled: Boolean(id),
  });
