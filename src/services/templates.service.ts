import api from '@/lib/api';
import type { PaginatedResponse, SignatureStyling, Template } from '@/types';

export interface TemplateListParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: Template['status'];
  isPublic?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateTemplateData {
  name: string;
  description?: string;
  category: string;
  html: string;
  fields: string[];
  styling?: Partial<SignatureStyling>;
  isDefault?: boolean;
  isPublic?: boolean;
  tags?: string[];
}

export type UpdateTemplateData = Partial<CreateTemplateData>;

export interface AssignTemplateResult {
  assigned: number;
}

export async function getAll(
  params?: TemplateListParams
): Promise<PaginatedResponse<Template>> {
  const { data } = await api.get<PaginatedResponse<Template>>('/templates', { params });
  return data;
}

export async function getById(id: string): Promise<Template> {
  const { data } = await api.get<Template>(`/templates/${id}`);
  return data;
}

export async function create(data: CreateTemplateData): Promise<Template> {
  const { data: response } = await api.post<Template>('/templates', data);
  return response;
}

export async function update(id: string, data: UpdateTemplateData): Promise<Template> {
  const { data: response } = await api.patch<Template>(`/templates/${id}`, data);
  return response;
}

export async function deleteTemplate(id: string): Promise<void> {
  await api.delete(`/templates/${id}`);
}

export async function getCategories(): Promise<string[]> {
  const { data } = await api.get<string[]>('/templates/categories');
  return data;
}

export async function duplicate(id: string): Promise<Template> {
  const { data } = await api.post<Template>(`/templates/${id}/duplicate`);
  return data;
}

export async function assignToUsers(
  templateId: string,
  userIds: string[]
): Promise<AssignTemplateResult> {
  const { data } = await api.post<AssignTemplateResult>(
    `/templates/${templateId}/assign`,
    { userIds }
  );
  return data;
}

export { deleteTemplate as delete };
