"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getDormitories,
  type DormitoryListParams,
  type DormitoryListResponse,
} from "@/features/dormitories/api/dormitories";
import { dormitoryQueryKeys } from "@/features/dormitories/hooks/query-keys";

export const useDormitoryList = (params: DormitoryListParams) =>
  useQuery<DormitoryListResponse, Error>({
    queryKey: dormitoryQueryKeys.list(params),
    queryFn: () => getDormitories(params),
    placeholderData: (previousData) => previousData,
  });
