import { api } from "@/lib/api/client";

import type { SksDefinitionList, SksReportRow } from "@/features/sks/types";

export type SksDefinitionListParams = {
  fan_id: string;
  page?: number;
  page_size?: number;
};

export type SksDefinitionListResponse = SksDefinitionList;

export const getSksDefinitions = async (params: SksDefinitionListParams) => {
  const response = await api.get<SksDefinitionListResponse>("/sks", { params });
  return response;
};

export type SksReportParams = {
  fan_id: string;
};

export const getSksReport = async (params: SksReportParams) => {
  const response = await api.get<SksReportRow[]>("/reports/sks", { params });
  return response;
};
