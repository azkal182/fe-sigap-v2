import { apiClient } from "@/lib/api/client";
import type {
  ClassSchedule,
  ClassScheduleListResponse,
  ClassScheduleListParams,
  CreateClassSchedulePayload,
  UpdateClassSchedulePayload,
} from "../types";

export const getClassSchedules = async (
  params: ClassScheduleListParams = {},
): Promise<ClassScheduleListResponse> => {
  const response = await apiClient.get<{ data: ClassScheduleListResponse }>("/class-schedules", { params });
  return response.data.data;
};

export const getClassScheduleDetail = async (id: string): Promise<ClassSchedule> => {
  const response = await apiClient.get<{ data: ClassSchedule }>(`/class-schedules/${id}`);
  return response.data.data;
};

export const createClassSchedule = async (payload: CreateClassSchedulePayload): Promise<ClassSchedule> => {
  const response = await apiClient.post<{ data: ClassSchedule }>("/class-schedules", payload);
  return response.data.data;
};

export const updateClassSchedule = async (
  id: string,
  payload: UpdateClassSchedulePayload,
): Promise<ClassSchedule> => {
  const response = await apiClient.put<{ data: ClassSchedule }>(`/class-schedules/${id}`, payload);
  return response.data.data;
};

export const deleteClassSchedule = async (id: string): Promise<void> => {
  await apiClient.delete(`/class-schedules/${id}`);
};
