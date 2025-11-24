import type { UserListParams, RoleListParams, AuditLogListParams } from "../types";

export const userQueryKeys = {
  all: ["users"] as const,
  lists: () => [...userQueryKeys.all, "list"] as const,
  list: (params: UserListParams) => [...userQueryKeys.lists(), params] as const,
  details: () => [...userQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...userQueryKeys.details(), id] as const,
};

export const roleQueryKeys = {
  all: ["roles"] as const,
  lists: () => [...roleQueryKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) => [...roleQueryKeys.lists(), params] as const,
  details: () => [...roleQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...roleQueryKeys.details(), id] as const,
};

export const permissionQueryKeys = {
  all: ["permissions"] as const,
  lists: () => [...permissionQueryKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) => [...permissionQueryKeys.lists(), params] as const,
};

export const auditLogQueryKeys = {
  all: ["audit-logs"] as const,
  lists: () => [...auditLogQueryKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) => [...auditLogQueryKeys.lists(), params] as const,
  details: () => [...auditLogQueryKeys.all, "detail"] as const,
  detail: (id: string) => [...auditLogQueryKeys.details(), id] as const,
};
