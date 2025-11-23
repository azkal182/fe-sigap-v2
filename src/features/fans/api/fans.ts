import { api } from "@/lib/api/client";

import type { Fan, FanList } from "@/features/fans/types";

export type FanListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  dormitory_id?: string;
  level?: string;
};

export type FanListResponse = FanList;

export const getFans = async (params?: FanListParams) => {
  const response = await api.get<FanListResponse>("/fans", { params });
  return response;
};

export const getFanDetail = async (id: string) => {
  const response = await api.get<{ fan: Fan }>(`/fans/${id}`);
  return response.fan ?? (response as unknown as Fan);
};

export type UpsertFanPayload = {
  dormitory_id: string;
  name: string;
  level: string;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
};

export const createFan = async (payload: UpsertFanPayload) =>
  api.post<Fan>("/fans", payload);

export const updateFan = async (id: string, payload: UpsertFanPayload) =>
  api.put<Fan>(`/fans/${id}`, payload);

export const deleteFan = async (id: string) =>
  api.delete(`/fans/${id}`, { rawResponse: true });
