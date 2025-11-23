import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

type EnvelopeCandidate = {
  success?: unknown;
  data?: unknown;
  error?: unknown;
  message?: unknown;
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getApiBaseUrl = () =>
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api";

export const unwrapEnvelope = <T>(value: unknown): T => {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid API response format");
  }

  const candidate = value as EnvelopeCandidate;

  if (typeof candidate.success !== "boolean" || !("data" in candidate)) {
    throw new Error("Response is not a valid envelope");
  }

  if (!candidate.success) {
    const message =
      (typeof candidate.error === "string" && candidate.error) ||
      (typeof candidate.message === "string" && candidate.message) ||
      "Request failed";

    throw new Error(message);
  }

  return candidate.data as T;
};
