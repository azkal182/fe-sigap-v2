import { useQuery } from "@tanstack/react-query";

import { getClassSchedules, type ClassScheduleListParams } from "@/features/classes/api/classes";
import { classQueryKeys } from "@/features/classes/hooks/query-keys";
import type { ClassScheduleList } from "@/features/classes/types";

type UseClassSchedulesOptions = {
  params?: Partial<Omit<ClassScheduleListParams, "class_id">>;
  enabled?: boolean;
};

const fallbackKey = ["classes", "schedules", "__pending__"] as const;

export const useClassSchedules = (classId?: string, options?: UseClassSchedulesOptions) => {
  const finalParams: ClassScheduleListParams | undefined = classId
    ? { class_id: classId, ...options?.params }
    : undefined;

  const queryKey = finalParams ? classQueryKeys.schedules(finalParams) : fallbackKey;

  return useQuery<ClassScheduleList, Error>({
    queryKey,
    queryFn: () => {
      if (!finalParams) {
        throw new Error("Class ID diperlukan untuk memuat jadwal");
      }

      return getClassSchedules(finalParams);
    },
    enabled: Boolean(finalParams) && (options?.enabled ?? true),
    placeholderData: (previousData) => previousData,
  });
};
