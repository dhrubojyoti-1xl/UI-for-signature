import api from '@/lib/api';
import type { Coupon, Invoice, PaginatedResponse, Plan, Subscription } from '@/types';

export interface CurrentPlanResponse {
  plan: Plan;
  subscription: Subscription | null;
}

export interface PaymentData {
  paymentMethod: string;
  paymentToken?: string;
  couponCode?: string;
}

export interface InvoiceListParams {
  page?: number;
  limit?: number;
  status?: Invoice['status'];
  startDate?: string;
  endDate?: string;
}

export interface ApplyCouponResult {
  discount: number;
  coupon: Coupon;
}

export async function getCurrentPlan(): Promise<CurrentPlanResponse> {
  const { data } = await api.get<CurrentPlanResponse>('/billing/plan');
  return data;
}

export async function getPlans(): Promise<Plan[]> {
  const { data } = await api.get<Plan[]>('/billing/plans');
  return data;
}

export async function subscribe(
  planId: string,
  paymentData: PaymentData
): Promise<Subscription> {
  const { data } = await api.post<Subscription>('/billing/subscribe', {
    planId,
    ...paymentData,
  });
  return data;
}

export async function cancelSubscription(): Promise<Subscription> {
  const { data } = await api.post<Subscription>('/billing/cancel');
  return data;
}

export async function getInvoices(
  params?: InvoiceListParams
): Promise<PaginatedResponse<Invoice>> {
  const { data } = await api.get<PaginatedResponse<Invoice>>('/billing/invoices', {
    params,
  });
  return data;
}

export async function applyCoupon(code: string): Promise<ApplyCouponResult> {
  const { data } = await api.post<ApplyCouponResult>('/billing/apply-coupon', { code });
  return data;
}
