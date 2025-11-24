// User Management Types
export type User = {
  id: string;
  username: string;
  name: string;
  is_active: boolean;
  roles?: string[];
  permissions?: string[];
  dormitories?: Array<{
    id: string;
    name: string;
  }>;
  created_at: string;
  updated_at: string;
};

export type UserListResponse = {
  users: User[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type UserListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean;
  role_id?: string;
};

export type CreateUserPayload = {
  username: string;
  password: string;
  name: string;
  role_ids?: string[];
};

export type UpdateUserPayload = {
  name?: string;
  username?: string;
  is_active?: boolean;
  role_ids?: string[];
};

// Role Management Types
export type Role = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  is_protected: boolean;
  permissions?: string[];
  created_at: string;
  updated_at: string;
};

export type RoleListResponse = {
  roles: Role[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type RoleListParams = {
  page?: number;
  page_size?: number;
  search?: string;
  is_active?: boolean;
};

export type CreateRolePayload = {
  name: string;
  slug: string;
  is_active?: boolean;
  is_protected?: boolean;
  permission_ids?: string[];
};

export type UpdateRolePayload = {
  name?: string;
  slug?: string;
  is_active?: boolean;
};

// Permission Types
export type Permission = {
  id: string;
  name: string;
  slug: string;
  resource?: string;
  action?: string;
};

export type PermissionListResponse = {
  permissions: Permission[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

// Audit Log Types
export type AuditLog = {
  id: string;
  user_id: string;
  user_name?: string;
  action: string;
  resource_type?: string;
  resource_id?: string;
  details?: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
};

export type AuditLogListResponse = {
  logs: AuditLog[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type AuditLogListParams = {
  page?: number;
  page_size?: number;
  user_id?: string;
  action?: string;
  resource_type?: string;
  date_from?: string;
  date_to?: string;
};
