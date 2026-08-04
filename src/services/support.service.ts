import api from '@/lib/api';
import type { PaginatedResponse, Ticket } from '@/types';

export interface TicketListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: Ticket['status'];
  priority?: Ticket['priority'];
  category?: string;
}

export interface CreateTicketData {
  subject: string;
  description: string;
  category: string;
  priority?: Ticket['priority'];
  attachments?: string[];
}

export async function getAll(params?: TicketListParams): Promise<PaginatedResponse<Ticket>> {
  const { data } = await api.get<PaginatedResponse<Ticket>>('/support/tickets', { params });
  return data;
}

export async function getById(id: string): Promise<Ticket> {
  const { data } = await api.get<Ticket>(`/support/tickets/${id}`);
  return data;
}

export async function create(data: CreateTicketData): Promise<Ticket> {
  const { data: response } = await api.post<Ticket>('/support/tickets', data);
  return response;
}

export async function addMessage(ticketId: string, message: string): Promise<Ticket> {
  const { data } = await api.post<Ticket>(`/support/tickets/${ticketId}/messages`, {
    content: message,
  });
  return data;
}

export async function updateStatus(id: string, status: Ticket['status']): Promise<Ticket> {
  const { data } = await api.patch<Ticket>(`/support/tickets/${id}/status`, { status });
  return data;
}
