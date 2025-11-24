export type ClassTeacher = {
  id: string;
  name: string;
  role?: string;
  phone?: string;
  email?: string;
};

export type ClassStudent = {
  id: string;
  name: string;
  nis?: string;
  status?: string;
  enrolled_at?: string;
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
  is_active?: boolean;
  created_at: string;
  updated_at: string;
};

export type ClassItem = {
  id: string;
  fan_id: string;
  name: string;
  capacity?: number | null;
  is_active?: boolean;
  level?: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
  fan_name?: string;
  students_count?: number;
  teachers_count?: number;
};

export type ClassDetail = ClassItem & {
  fan?: {
    id: string;
    name: string;
    level?: string;
    dormitory_id?: string;
  } | null;
  teachers?: ClassTeacher[];
  students?: ClassStudent[];
  schedules?: ClassSchedule[];
};

export type ClassList = {
  classes: ClassItem[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type UpsertClassPayload = {
  fan_id?: string;
  name: string;
  capacity?: number | null;
  is_active?: boolean;
  level?: string;
  description?: string | null;
};

export type ClassScheduleList = {
  schedules: ClassSchedule[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type EnrollClassStudentPayload = {
  student_id: string;
  start_date: string;
};

export type AssignClassStaffPayload = {
  user_id: string;
  role: string;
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

export type ClassScheduleListParams = {
  page?: number;
  page_size?: number;
  class_id?: string;
  teacher_id?: string;
  subject_id?: string;
  day_of_week?: string;
  dormitory_id?: string;
};
