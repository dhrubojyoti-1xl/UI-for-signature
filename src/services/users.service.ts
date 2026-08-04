import api from '@/lib/api';
import type { PaginatedResponse, User, UserRole } from '@/types';

export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: User['status'];
  department?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateUserData {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  phone?: string;
  jobTitle?: string;
  department?: string;
}

export type UpdateUserData = Partial<CreateUserData>;

export type BulkUserAction = 'activate' | 'suspend' | 'delete' | 'assign-signature';

export interface InviteResult {
  invited: number;
  failed: string[];
}

export interface BulkActionResult {
  affected: number;
}

export interface ImportUsersResult {
  imported: number;
  failed: number;
  errors?: { row: number; message: string }[];
}

export async function getAll(params?: UserListParams): Promise<PaginatedResponse<User>> {
  const { data } = await api.get<PaginatedResponse<User>>('/users', { params });
  return data;
}

export async function getById(id: string): Promise<User> {
  const { data } = await api.get<User>(`/users/${id}`);
  return data;
}

export async function create(data: CreateUserData): Promise<User> {
  const { data: response } = await api.post<User>('/users', data);
  return response;
}

export async function update(id: string, data: UpdateUserData): Promise<User> {
  const { data: response } = await api.patch<User>(`/users/${id}`, data);
  return response;
}

export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/users/${id}`);
}

export async function invite(emails: string[]): Promise<InviteResult> {
  const { data } = await api.post<InviteResult>('/users/invite', { emails });
  return data;
}

export async function bulkAction(
  action: BulkUserAction,
  userIds: string[]
): Promise<BulkActionResult> {
  const { data } = await api.post<BulkActionResult>('/users/bulk-action', {
    action,
    userIds,
  });
  return data;
}

export async function importUsers(file: File): Promise<ImportUsersResult> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<ImportUsersResult>('/users/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export { deleteUser as delete };
