import { apiClient } from "@/lib/api/client";
import type {
  Role,
  RoleListResponse,
  RoleListParams,
  CreateRolePayload,
  UpdateRolePayload,
  Permission,
  PermissionListResponse,
} from "../types";

// Roles API
export const getRoles = async (params: RoleListParams = {}): Promise<RoleListResponse> => {
  const response = await apiClient.get<{ data: RoleListResponse }>("/roles", { params });
  return response.data.data;
};

export const getRoleDetail = async (id: string): Promise<Role> => {
  const response = await apiClient.get<{ data: Role }>(`/roles/${id}`);
  return response.data.data;
};

export const createRole = async (payload: CreateRolePayload): Promise<Role> => {
  const response = await apiClient.post<{ data: Role }>("/roles", payload);
  return response.data.data;
};

export const updateRole = async (id: string, payload: UpdateRolePayload): Promise<Role> => {
  const response = await apiClient.put<{ data: Role }>(`/roles/${id}`, payload);
  return response.data.data;
};

export const deleteRole = async (id: string): Promise<void> => {
  await apiClient.delete(`/roles/${id}`);
};

export const assignPermission = async (roleId: string, permissionId: string): Promise<Role> => {
  const response = await apiClient.post<{ data: Role }>(`/roles/${roleId}/permissions`, {
    permission_id: permissionId,
  });
  return response.data.data;
};

export const removePermission = async (roleId: string, permissionId: string): Promise<void> => {
  await apiClient.delete(`/roles/${roleId}/permissions/${permissionId}`);
};

// Permissions API
export const getPermissions = async (params?: Record<string, unknown>): Promise<PermissionListResponse> => {
  const response = await apiClient.get<{ data: PermissionListResponse }>("/permissions", { params });
  return response.data.data;
};
