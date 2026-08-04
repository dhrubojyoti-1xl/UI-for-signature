import api from '@/lib/api';
import type { Asset, PaginatedResponse } from '@/types';

export interface AssetListParams {
  page?: number;
  limit?: number;
  search?: string;
  mimeType?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AssetUsage {
  usedIn: string[];
}

export async function getAll(params?: AssetListParams): Promise<PaginatedResponse<Asset>> {
  const { data } = await api.get<PaginatedResponse<Asset>>('/assets', { params });
  return data;
}

export async function upload(
  file: File,
  onUploadProgress?: (progressEvent: { loaded: number; total?: number }) => void
): Promise<Asset> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post<Asset>('/assets', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });
  return data;
}

export async function deleteAsset(id: string): Promise<void> {
  await api.delete(`/assets/${id}`);
}

export async function getUsage(id: string): Promise<AssetUsage> {
  const { data } = await api.get<AssetUsage>(`/assets/${id}/usage`);
  return data;
}

export { deleteAsset as delete };
