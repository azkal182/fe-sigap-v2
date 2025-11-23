import { useQuery } from "@tanstack/react-query";

import { getDormitories } from "@/features/dormitories/api/dormitories";
import type { Dormitory, DormitoryList } from "@/features/dormitories/types";

const DORMITORY_OPTION_PAGE_SIZE = 200;

export const useDormitoryOptions = () =>
  useQuery<DormitoryList, Error, Dormitory[]>({
    queryKey: ["dormitories", "options"],
    queryFn: () => getDormitories({ page_size: DORMITORY_OPTION_PAGE_SIZE }),
    select: (data) => data.dormitories,
    staleTime: 1000 * 60 * 5,
  });
