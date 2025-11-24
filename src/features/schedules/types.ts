export type ScheduleSlot = {
  id: string;
  dormitory_id: string;
  slot_number: number;
  name: string;
  start_time: string;
  end_time: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ClassSchedule = {
  id: string;
  class_id: string;
  dormitory_id: string;
  teacher_id: string;
  subject_id?: string | null;
  slot_id?: string | null;
  day_of_week: string;
  start_time?: string | null;
  end_time?: string | null;
  location?: string | null;
  notes?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Populated fields
  class_name?: string;
  teacher_name?: string;
  subject_name?: string;
  slot_name?: string;
};

export type ClassScheduleListResponse = {
  schedules: ClassSchedule[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type ClassScheduleListParams = {
  page?: number;
  page_size?: number;
  class_id?: string;
  teacher_id?: string;
  subject_id?: string;
  day_of_week?: string;
  dormitory_id?: string;
};

export type CreateClassSchedulePayload = {
  class_id: string;
  dormitory_id: string;
  teacher_id: string;
  day_of_week: string;
  subject_id?: string | null;
  slot_id?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  location?: string | null;
  notes?: string | null;
};

export type UpdateClassSchedulePayload = {
  subject_id?: string | null;
  teacher_id?: string;
  slot_id?: string | null;
  day_of_week?: string;
  start_time?: string | null;
  end_time?: string | null;
  location?: string | null;
  notes?: string | null;
  is_active?: boolean;
};

// Schedule Slots Types
export type ScheduleSlotListResponse = {
  slots: ScheduleSlot[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type ScheduleSlotListParams = {
  page?: number;
  page_size?: number;
  dormitory_id?: string;
  is_active?: boolean;
};

export type CreateScheduleSlotPayload = {
  dormitory_id: string;
  slot_number: number;
  name: string;
  start_time: string;
  end_time: string;
  description?: string | null;
};

export type UpdateScheduleSlotPayload = {
  slot_number?: number;
  name?: string;
  start_time?: string;
  end_time?: string;
  description?: string | null;
  is_active?: boolean;
};
