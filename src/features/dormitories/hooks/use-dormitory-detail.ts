"use client";

import { useQuery } from "@tanstack/react-query";

import { getDormitoryDetail } from "@/features/dormitories/api/dormitories";
import { dormitoryQueryKeys } from "@/features/dormitories/hooks/query-keys";
import type { Dormitory } from "@/features/dormitories/types";

const fallbackQueryKey = dormitoryQueryKeys.detail("__pending__");

export const useDormitoryDetail = (id?: string) => {
  const queryKey = id ? dormitoryQueryKeys.detail(id) : fallbackQueryKey;

  return useQuery<Dormitory, Error>({
    queryKey,
    queryFn: () => {
      if (!id) {
        throw new Error("Dormitory ID is required");
      }
      return getDormitoryDetail(id);
    },
    enabled: Boolean(id),
  });
};
