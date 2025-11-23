export type DormitoryGender = "male" | "female";

export type DormitoryUserAssignment = {
  id: string;
  name: string;
  username: string;
  roles: string[];
  assigned_at: string;
};

export type FanLevel = "primary" | "secondary" | "tertiary";

export type DormitoryFanSummary = {
  id: string;
  name: string;
  level: FanLevel;
  class_count: number;
  created_at: string;
};

export type DormitoryAuditEntry = {
  id: string;
  actor?: string;
  action: string;
  description: string;
  created_at: string;
};

export type Dormitory = {
  id: string;
  name: string;
  code: string;
  gender: DormitoryGender;
  level: string;
  description?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  /** Optional capacity fields while waiting for backend availability */
  capacity_current?: number | null;
  capacity_max?: number | null;
  assigned_users?: DormitoryUserAssignment[];
  fans?: DormitoryFanSummary[];
  audit_logs?: DormitoryAuditEntry[];
};

export type DormitoryList = {
  dormitories: Dormitory[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};
