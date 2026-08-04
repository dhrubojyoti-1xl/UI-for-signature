import api from '@/lib/api';
import type { Company, CompanyAddress, CompanyBranding, CompanySettings } from '@/types';

export interface UpdateCompanyData {
  name?: string;
  domain?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: Partial<CompanyAddress>;
}

export async function getCurrent(): Promise<Company> {
  const { data } = await api.get<Company>('/companies/current');
  return data;
}

export async function update(data: UpdateCompanyData): Promise<Company> {
  const { data: response } = await api.patch<Company>('/companies/current', data);
  return response;
}

export async function updateBranding(data: Partial<CompanyBranding>): Promise<Company> {
  const { data: response } = await api.patch<Company>('/companies/current/branding', data);
  return response;
}

export async function getSettings(): Promise<CompanySettings> {
  const { data } = await api.get<CompanySettings>('/companies/current/settings');
  return data;
}

export async function updateSettings(
  data: Partial<CompanySettings>
): Promise<CompanySettings> {
  const { data: response } = await api.patch<CompanySettings>(
    '/companies/current/settings',
    data
  );
  return response;
}
