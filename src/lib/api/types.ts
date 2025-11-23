export type ApiEnvelope<TData = unknown> = {
  success: boolean;
  message?: string;
  error?: string | null;
  data: TData;
};

export const isApiEnvelope = (value: unknown): value is ApiEnvelope<unknown> => {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return "success" in value && "data" in value;
};
