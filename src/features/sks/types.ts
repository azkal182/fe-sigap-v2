export type SksDefinition = {
  id: string;
  fan_id: string;
  subject_id?: string | null;
  code: string;
  name: string;
  kkm?: number | null;
  description?: string | null;
  is_active?: boolean;
  created_at: string;
  updated_at: string;
};

export type SksDefinitionList = {
  definitions: SksDefinition[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type SksReportRow = {
  fan_id: string;
  sks_id: string;
  is_passed: boolean;
  average_score?: number | null;
};
