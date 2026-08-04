import api from '@/lib/api';
import type {
  AuditLog,
  Company,
  Coupon,
  PaginatedResponse,
  Plan,
  PlanFeature,
  PlanLimits,
} from '@/types';

export interface AdminCompanyListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Company['status'];
  plan?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface UpdateCompanyData {
  name?: string;
  status?: Company['status'];
  plan?: string;
}

export interface CreatePlanData {
  name: string;
  slug: string;
  description?: string;
  price: number;
  currency: string;
  interval: Plan['interval'];
  features: PlanFeature[];
  limits: PlanLimits;
  isActive?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
}

export type UpdatePlanData = Partial<CreatePlanData>;

export interface CouponListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface CreateCouponData {
  code: string;
  description?: string;
  discountType: Coupon['discountType'];
  discountValue: number;
  maxUses: number;
  validFrom: string;
  validUntil: string;
  isActive?: boolean;
}

export interface AuditLogParams {
  page?: number;
  limit?: number;
  action?: string;
  resource?: string;
  userId?: string;
  companyId?: string;
  startDate?: string;
  endDate?: string;
}

export interface PlatformStats {
  totalCompanies: number;
  activeCompanies: number;
  trialCompanies: number;
  totalUsers: number;
  totalSignatures: number;
  totalRevenue: number;
  mrr: number;
  churnRate: number;
}

export async function getCompanies(
  params?: AdminCompanyListParams
): Promise<PaginatedResponse<Company>> {
  const { data } = await api.get<PaginatedResponse<Company>>('/admin/companies', { params });
  return data;
}

export async function getCompany(id: string): Promise<Company> {
  const { data } = await api.get<Company>(`/admin/companies/${id}`);
  return data;
}

export async function updateCompany(id: string, data: UpdateCompanyData): Promise<Company> {
  const { data: response } = await api.patch<Company>(`/admin/companies/${id}`, data);
  return response;
}

export async function suspendCompany(id: string): Promise<Company> {
  const { data } = await api.post<Company>(`/admin/companies/${id}/suspend`);
  return data;
}

export async function getPlans(): Promise<Plan[]> {
  const { data } = await api.get<Plan[]>('/admin/plans');
  return data;
}

export async function createPlan(data: CreatePlanData): Promise<Plan> {
  const { data: response } = await api.post<Plan>('/admin/plans', data);
  return response;
}

export async function updatePlan(id: string, data: UpdatePlanData): Promise<Plan> {
  const { data: response } = await api.patch<Plan>(`/admin/plans/${id}`, data);
  return response;
}

export async function getCoupons(
  params?: CouponListParams
): Promise<PaginatedResponse<Coupon>> {
  const { data } = await api.get<PaginatedResponse<Coupon>>('/admin/coupons', { params });
  return data;
}

export async function createCoupon(data: CreateCouponData): Promise<Coupon> {
  const { data: response } = await api.post<Coupon>('/admin/coupons', data);
  return response;
}

export async function deleteCoupon(id: string): Promise<void> {
  await api.delete(`/admin/coupons/${id}`);
}

export async function getAuditLogs(
  params?: AuditLogParams
): Promise<PaginatedResponse<AuditLog>> {
  const { data } = await api.get<PaginatedResponse<AuditLog>>('/admin/audit-logs', {
    params,
  });
  return data;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const { data } = await api.get<PlatformStats>('/admin/stats');
  return data;
}
