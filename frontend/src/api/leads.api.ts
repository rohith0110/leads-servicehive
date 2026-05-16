import { api } from '@/lib/axios';
import type {
  ApiSuccess,
  Lead,
  LeadFilters,
  LeadFormValues,
  PaginatedResult,
} from '@/types';

/** Strips empty/undefined filter values so the URL stays clean. */
function toParams(filters: Partial<LeadFilters>): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== '' && value !== null) {
      params[key] = String(value);
    }
  }
  return params;
}

export const leadsApi = {
  async list(filters: LeadFilters): Promise<PaginatedResult<Lead>> {
    const { data } = await api.get<ApiSuccess<PaginatedResult<Lead>>>('/leads', {
      params: toParams(filters),
    });
    return data.data;
  },

  async getOne(id: string): Promise<Lead> {
    const { data } = await api.get<ApiSuccess<{ lead: Lead }>>(`/leads/${id}`);
    return data.data.lead;
  },

  async create(body: LeadFormValues): Promise<Lead> {
    const { data } = await api.post<ApiSuccess<{ lead: Lead }>>('/leads', body);
    return data.data.lead;
  },

  async update(id: string, body: Partial<LeadFormValues>): Promise<Lead> {
    const { data } = await api.patch<ApiSuccess<{ lead: Lead }>>(`/leads/${id}`, body);
    return data.data.lead;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/leads/${id}`);
  },

  async exportCsv(filters: Omit<LeadFilters, 'page' | 'limit'>): Promise<Blob> {
    const { data } = await api.get('/leads/export', {
      params: toParams(filters),
      responseType: 'blob',
    });
    return data as Blob;
  },
};
