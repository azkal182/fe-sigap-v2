import { useQuery } from "@tanstack/react-query";

import { getSksReport, type SksReportParams } from "@/features/sks/api/sks";
import type { SksReportRow } from "@/features/sks/types";

const sksQueryKeys = {
  report: (params: SksReportParams) => ["sks", "report", params.fan_id] as const,
};

export const useFanSksReport = (params: SksReportParams) =>
  useQuery<SksReportRow[], Error>({
    queryKey: sksQueryKeys.report(params),
    queryFn: () => getSksReport(params),
    enabled: Boolean(params.fan_id),
  });
