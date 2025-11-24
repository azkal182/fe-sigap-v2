import { apiClient } from "@/lib/api/client";
import type { AuditLog, AuditLogListParams, PaginatedResponse } from "../types";

export const getAuditLogs = async (
  params?: AuditLogListParams,
): Promise<PaginatedResponse<AuditLog>> => {
  const response = await apiClient.get<PaginatedResponse<AuditLog>>("/audit-logs", { params });
  return response.data;
};

export const getAuditLogDetail = async (id: string): Promise<AuditLog> => {
  const response = await apiClient.get<AuditLog>(`/audit-logs/${id}`);
  return response.data;
};
