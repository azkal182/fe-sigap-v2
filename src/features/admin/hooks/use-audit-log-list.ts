import { useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "../api/audit-logs";
import { auditLogQueryKeys } from "./query-keys";
import type { AuditLog, AuditLogListParams, PaginatedResponse } from "../types";

export const useAuditLogList = (params?: AuditLogListParams) =>
  useQuery<PaginatedResponse<AuditLog>, Error>({
    queryKey: auditLogQueryKeys.list(params),
    queryFn: () => getAuditLogs(params),
  });
