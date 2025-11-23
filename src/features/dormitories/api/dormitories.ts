import { api } from "@/lib/api/client";

import type {
  Dormitory,
  DormitoryList,
  DormitoryGender,
} from "@/features/dormitories/types";

export type DormitoryListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  gender?: DormitoryGender;
  level?: string;
  is_active?: boolean;
};

export type DormitoryListResponse = DormitoryList;

export const getDormitories = async (params?: DormitoryListParams) => {
  const response = await api.get<DormitoryListResponse>("/dormitories", {
    params,
  });

  return response;
};

export type DormitoryDetailResponse = {
  dormitory: Dormitory;
};

export const getDormitoryDetail = async (id: string) => {
  const response = await api.get<DormitoryDetailResponse>(`/dormitories/${id}`);
  return response.dormitory;
};

export const assignDormitoryUser = async (id: string, userId: string) => {
  await api.post(`/dormitories/${id}/users`, { user_id: userId });
};

export const removeDormitoryUser = async (id: string, userId: string) => {
  await api.delete(`/dormitories/${id}/users/${userId}`);
};

export type UpsertDormitoryPayload = {
  name: string;
  code: string;
  gender: DormitoryGender;
  level: string;
  description?: string | null;
  is_active: boolean;
};

export const createDormitory = async (payload: UpsertDormitoryPayload) =>
  api.post<Dormitory>("/dormitories", payload);

export const updateDormitory = async (id: string, payload: UpsertDormitoryPayload) =>
  api.put<Dormitory>(`/dormitories/${id}`, payload);

export const deleteDormitory = async (id: string) =>
  api.delete(`/dormitories/${id}`, { rawResponse: true });
