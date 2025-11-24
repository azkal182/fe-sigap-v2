import { apiClient } from "@/lib/api/client";
import type {
  ScheduleSlot,
  ScheduleSlotListResponse,
  ScheduleSlotListParams,
  CreateScheduleSlotPayload,
  UpdateScheduleSlotPayload,
} from "../types";

export const getScheduleSlots = async (
  params: ScheduleSlotListParams = {},
): Promise<ScheduleSlotListResponse> => {
  const response = await apiClient.get<{ data: ScheduleSlotListResponse }>("/schedule-slots", { params });
  return response.data.data;
};

export const getScheduleSlotDetail = async (id: string): Promise<ScheduleSlot> => {
  const response = await apiClient.get<{ data: ScheduleSlot }>(`/schedule-slots/${id}`);
  return response.data.data;
};

export const createScheduleSlot = async (payload: CreateScheduleSlotPayload): Promise<ScheduleSlot> => {
  const response = await apiClient.post<{ data: ScheduleSlot }>("/schedule-slots", payload);
  return response.data.data;
};

export const updateScheduleSlot = async (
  id: string,
  payload: UpdateScheduleSlotPayload,
): Promise<ScheduleSlot> => {
  const response = await apiClient.put<{ data: ScheduleSlot }>(`/schedule-slots/${id}`, payload);
  return response.data.data;
};

export const deleteScheduleSlot = async (id: string): Promise<void> => {
  await apiClient.delete(`/schedule-slots/${id}`);
};
