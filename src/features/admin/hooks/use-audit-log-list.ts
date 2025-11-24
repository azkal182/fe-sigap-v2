import { useQuery } from "@tanstack/react-query";
import { getAuditLogs } from "../api/audit-logs";
import { auditLogQueryKeys } from "./query-keys";
import type { AuditLogListParams, AuditLogListResponse } from "../types";

export const useAuditLogList = (params?: AuditLogListParams) =>
  useQuery<AuditLogListResponse, Error>({
    queryKey: auditLogQueryKeys.list(params),
    queryFn: () => getAuditLogs(params),
  });
