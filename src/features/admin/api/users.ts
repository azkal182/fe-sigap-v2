import { apiClient } from "@/lib/api/client";
import type {
  User,
  UserListResponse,
  UserListParams,
  CreateUserPayload,
  UpdateUserPayload,
} from "../types";

export const getUsers = async (params: UserListParams = {}): Promise<UserListResponse> => {
  const response = await apiClient.get<{ data: UserListResponse }>("/users", { params });
  return response.data.data;
};

export const getUserDetail = async (id: string): Promise<User> => {
  const response = await apiClient.get<{ data: User }>(`/users/${id}`);
  return response.data.data;
};

export const createUser = async (payload: CreateUserPayload): Promise<User> => {
  const response = await apiClient.post<{ data: User }>("/users", payload);
  return response.data.data;
};

export const updateUser = async (id: string, payload: UpdateUserPayload): Promise<User> => {
  const response = await apiClient.put<{ data: User }>(`/users/${id}`, payload);
  return response.data.data;
};

export const deleteUser = async (id: string): Promise<void> => {
  await apiClient.delete(`/users/${id}`);
};

export const assignRole = async (userId: string, roleId: string): Promise<User> => {
  const response = await apiClient.post<{ data: User }>(`/users/${userId}/roles`, { role_id: roleId });
  return response.data.data;
};

export const removeRole = async (userId: string, roleId: string): Promise<void> => {
  await apiClient.delete(`/users/${userId}/roles/${roleId}`);
};
