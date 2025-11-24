import { apiClient } from "@/lib/api/client";
import type { AuditLog, AuditLogListParams, AuditLogListResponse } from "../types";

export const getAuditLogs = async (
  params?: AuditLogListParams,
): Promise<AuditLogListResponse> => {
  const response = await apiClient.get<AuditLogListResponse>("/audit-logs", { params });
  return response.data;
};

export const getAuditLogDetail = async (id: string): Promise<AuditLog> => {
  const response = await apiClient.get<AuditLog>(`/audit-logs/${id}`);
  return response.data;
};
