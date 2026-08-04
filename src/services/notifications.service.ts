import api from '@/lib/api';
import type { Notification, PaginatedResponse } from '@/types';

export interface NotificationListParams {
  page?: number;
  limit?: number;
  isRead?: boolean;
  type?: Notification['type'];
  category?: string;
}

export async function getAll(
  params?: NotificationListParams
): Promise<PaginatedResponse<Notification>> {
  const { data } = await api.get<PaginatedResponse<Notification>>('/notifications', {
    params,
  });
  return data;
}

export async function markAsRead(id: string): Promise<Notification> {
  const { data } = await api.patch<Notification>(`/notifications/${id}/read`);
  return data;
}

export async function markAllAsRead(): Promise<void> {
  await api.patch('/notifications/read-all');
}

export async function deleteNotification(id: string): Promise<void> {
  await api.delete(`/notifications/${id}`);
}

export { deleteNotification as delete };
