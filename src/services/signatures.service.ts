import api from '@/lib/api';
import type {
  PaginatedResponse,
  Signature,
  SignatureFields,
  SignatureStyling,
} from '@/types';

export interface SignatureListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Signature['status'];
  userId?: string;
  isDeployed?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CreateSignatureData {
  name: string;
  userId?: string;
  templateId?: string;
  fields: SignatureFields;
  styling?: Partial<SignatureStyling>;
  status?: Signature['status'];
}

export type UpdateSignatureData = Partial<CreateSignatureData>;

export interface SignaturePreview {
  html: string;
}

export interface BulkDeployResult {
  deployed: number;
  failed: number;
}

export async function getAll(
  params?: SignatureListParams
): Promise<PaginatedResponse<Signature>> {
  const { data } = await api.get<PaginatedResponse<Signature>>('/signatures', { params });
  return data;
}

export async function getById(id: string): Promise<Signature> {
  const { data } = await api.get<Signature>(`/signatures/${id}`);
  return data;
}

export async function create(data: CreateSignatureData): Promise<Signature> {
  const { data: response } = await api.post<Signature>('/signatures', data);
  return response;
}

export async function update(id: string, data: UpdateSignatureData): Promise<Signature> {
  const { data: response } = await api.patch<Signature>(`/signatures/${id}`, data);
  return response;
}

export async function deleteSignature(id: string): Promise<void> {
  await api.delete(`/signatures/${id}`);
}

export async function deploy(id: string): Promise<Signature> {
  const { data } = await api.post<Signature>(`/signatures/${id}/deploy`);
  return data;
}

export async function undeploy(id: string): Promise<Signature> {
  const { data } = await api.post<Signature>(`/signatures/${id}/undeploy`);
  return data;
}

export async function duplicate(id: string): Promise<Signature> {
  const { data } = await api.post<Signature>(`/signatures/${id}/duplicate`);
  return data;
}

export async function getPreview(id: string): Promise<SignaturePreview> {
  const { data } = await api.get<SignaturePreview>(`/signatures/${id}/preview`);
  return data;
}

export async function copyHtml(id: string): Promise<SignaturePreview> {
  const { data } = await api.get<SignaturePreview>(`/signatures/${id}/html`);
  return data;
}

export async function bulkDeploy(ids: string[]): Promise<BulkDeployResult> {
  const { data } = await api.post<BulkDeployResult>('/signatures/bulk-deploy', { ids });
  return data;
}

export { deleteSignature as delete };
