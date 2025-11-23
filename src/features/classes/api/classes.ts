import { api } from "@/lib/api/client";

import type {
  AssignClassStaffPayload,
  ClassDetail,
  ClassList,
  ClassScheduleList,
  CreateClassSchedulePayload,
  EnrollClassStudentPayload,
  UpsertClassPayload,
} from "@/features/classes/types";

export type ClassListParams = {
  fan_id?: string;
  level?: string;
  search?: string;
  page?: number;
  page_size?: number;
};

export type ClassListResponse = ClassList;

export type ClassScheduleListParams = {
  class_id: string;
  page?: number;
  page_size?: number;
};

export const getClasses = async (params?: ClassListParams) =>
  api.get<ClassListResponse>("/classes", { params });

export const getClassDetail = async (id: string) =>
  api.get<ClassDetail>(`/classes/${id}`);

export const getClassSchedules = async (params: ClassScheduleListParams) =>
  api.get<ClassScheduleList>("/class-schedules", { params });

export const createClass = async (payload: UpsertClassPayload) =>
  api.post<ClassDetail>("/classes", payload);

export const updateClass = async (id: string, payload: UpsertClassPayload) =>
  api.put<ClassDetail>(`/classes/${id}`, payload);

export const deleteClass = async (id: string) =>
  api.delete(`/classes/${id}`, { rawResponse: true });

export const enrollClassStudent = async (classId: string, payload: EnrollClassStudentPayload) =>
  api.post<ClassDetail>(`/classes/${classId}/students`, payload);

export const assignClassStaff = async (classId: string, payload: AssignClassStaffPayload) =>
  api.post<ClassDetail>(`/classes/${classId}/staff`, payload);

export const createClassSchedule = async (payload: CreateClassSchedulePayload) =>
  api.post("/class-schedules", payload);
