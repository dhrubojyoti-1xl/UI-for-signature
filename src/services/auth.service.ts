import api from '@/lib/api';
import type { AuthResponse, Company, User } from '@/types';

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  companyName: string;
  phone?: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  jobTitle?: string;
  department?: string;
  avatar?: string;
}

export interface MessageResponse {
  message: string;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
  return data;
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  const { data: response } = await api.post<AuthResponse>('/auth/register', data);
  return response;
}

export async function forgotPassword(email: string): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/forgot-password', { email });
  return data;
}

export async function resetPassword(
  token: string,
  password: string
): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/reset-password', {
    token,
    password,
  });
  return data;
}

export async function googleAuth(code: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/google', { code });
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function getSession(): Promise<{ user: User; company?: Company }> {
  const { data } = await api.get<{ user: User; company?: Company }>('/auth/session');
  return data;
}

export async function updateProfile(data: UpdateProfileData): Promise<User> {
  const { data: response } = await api.patch<User>('/auth/profile', data);
  return response;
}

export async function changePassword(
  oldPassword: string,
  newPassword: string
): Promise<MessageResponse> {
  const { data } = await api.post<MessageResponse>('/auth/change-password', {
    oldPassword,
    newPassword,
  });
  return data;
}
