import { toast } from "sonner";

export const notifySuccess = (message: string, description?: string) =>
  toast.success(message, description ? { description } : undefined);

export const notifyError = (message: string, description?: string) =>
  toast.error(message, description ? { description } : undefined);

export const notifyInfo = (message: string, description?: string) =>
  toast(message, description ? { description } : undefined);
