import api from '@/lib/api';
import type {
  ActivityItem,
  AnalyticsSummary,
  DashboardStats,
  PaginatedResponse,
} from '@/types';

export interface AnalyticsParams {
  startDate?: string;
  endDate?: string;
  groupBy?: 'day' | 'week' | 'month';
}

export interface ActivityLogParams {
  page?: number;
  limit?: number;
  type?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

export interface AdoptionRate {
  rate: number;
  totalUsers: number;
  usersWithSignature: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { data } = await api.get<DashboardStats>('/analytics/dashboard');
  return data;
}

export async function getSignatureAnalytics(
  params?: AnalyticsParams
): Promise<AnalyticsSummary> {
  const { data } = await api.get<AnalyticsSummary>('/analytics/signatures', { params });
  return data;
}

export async function getUserAnalytics(params?: AnalyticsParams): Promise<AnalyticsSummary> {
  const { data } = await api.get<AnalyticsSummary>('/analytics/users', { params });
  return data;
}

export async function getAdoptionRate(): Promise<AdoptionRate> {
  const { data } = await api.get<AdoptionRate>('/analytics/adoption-rate');
  return data;
}

export async function getActivityLog(
  params?: ActivityLogParams
): Promise<PaginatedResponse<ActivityItem>> {
  const { data } = await api.get<PaginatedResponse<ActivityItem>>('/analytics/activity', {
    params,
  });
  return data;
}
