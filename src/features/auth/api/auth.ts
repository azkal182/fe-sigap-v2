import { api } from "@/lib/api/client";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  RefreshPayload,
  UserProfile,
} from "@/features/auth/types";

export const authApi = {
  login: (payload: LoginPayload) =>
    api.post<AuthResponse>("/auth/login", payload),
  register: (payload: RegisterPayload) =>
    api.post<AuthResponse>("/auth/register", payload),
  refresh: (payload: RefreshPayload) =>
    api.post<AuthResponse>("/auth/refresh", payload),
  me: () => api.get<UserProfile>("/me"),
};
