export type FanLevel =
  | "junior"
  | "senior"
  | "advanced"
  | "primary"
  | "secondary"
  | "tertiary"
  | string;

export type Fan = {
  id: string;
  dormitory_id: string;
  name: string;
  level: FanLevel;
  description?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  created_at: string;
  updated_at: string;
  /** Optional relational payloads */
  dormitory_name?: string;
  dormitory_gender?: string;
  dormitory_level?: string;
  classes_count?: number;
  students_count?: number;
  sks_count?: number;
};

export type FanList = {
  fans: Fan[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};
