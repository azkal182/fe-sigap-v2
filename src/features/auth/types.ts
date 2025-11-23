export type DormitorySummary = {
  id: string;
  name: string;
};

export type UserProfile = {
  id: string;
  username: string;
  name: string;
  is_active: boolean;
  roles: string[];
  permissions: string[];
  dormitories: DormitorySummary[];
};

export type AuthResponse = {
  access_token: string;
  refresh_token: string;
  expires_at: string;
  user: UserProfile;
};

export type LoginPayload = {
  username: string;
  password: string;
};

export type RegisterPayload = {
  username: string;
  password: string;
  name: string;
  role_ids?: string[];
  dormitory_ids?: string[];
};

export type RefreshPayload = {
  refresh_token: string;
};

export type AuthSession = {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: string | null;
  user: UserProfile | null;
};
