import api from '@/lib/api';
import type { PaginatedResponse, Schedule } from '@/types';

export interface ScheduleListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Schedule['status'];
  targetType?: Schedule['targetType'];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateScheduleData {
  name: string;
  signatureId?: string;
  templateId?: string;
  targetType: Schedule['targetType'];
  targetIds: string[];
  startDate: string;
  endDate?: string;
  timezone: string;
}

export type UpdateScheduleData = Partial<CreateScheduleData>;

export async function getAll(
  params?: ScheduleListParams
): Promise<PaginatedResponse<Schedule>> {
  const { data } = await api.get<PaginatedResponse<Schedule>>('/schedules', { params });
  return data;
}

export async function getById(id: string): Promise<Schedule> {
  const { data } = await api.get<Schedule>(`/schedules/${id}`);
  return data;
}

export async function create(data: CreateScheduleData): Promise<Schedule> {
  const { data: response } = await api.post<Schedule>('/schedules', data);
  return response;
}

export async function update(id: string, data: UpdateScheduleData): Promise<Schedule> {
  const { data: response } = await api.patch<Schedule>(`/schedules/${id}`, data);
  return response;
}

export async function deleteSchedule(id: string): Promise<void> {
  await api.delete(`/schedules/${id}`);
}

export async function pause(id: string): Promise<Schedule> {
  const { data } = await api.post<Schedule>(`/schedules/${id}/pause`);
  return data;
}

export async function resume(id: string): Promise<Schedule> {
  const { data } = await api.post<Schedule>(`/schedules/${id}/resume`);
  return data;
}

export { deleteSchedule as delete };
