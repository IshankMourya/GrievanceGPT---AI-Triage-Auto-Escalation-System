import { api } from './api';
import { Grievance } from '../types/grievance';

export const grievanceService = {
  async createGrievance(data: {
    subject: string;
    description: string;
    department_id?: string;
    language?: string;
    attachments?: Array<{ file_name: string; file_url: string; file_type?: string; file_size?: number }>;
  }) {
    const res = await api.post<Grievance>('/grievances', data);
    return res.data;
  },

  async getMyGrievances() {
    const res = await api.get<Grievance[]>('/grievances/my');
    return res.data;
  },

  async getGrievanceById(id: string) {
    const res = await api.get<Grievance>(`/grievances/${id}`);
    return res.data;
  },

  async trackPublicGrievance(registrationNumber: string) {
    const res = await api.get<Grievance>(`/tracking/track?registration_number=${encodeURIComponent(registrationNumber)}`);
    return res.data;
  },

  async escalateGrievance(id: string, reason: string) {
    const res = await api.post<Grievance>(`/grievances/${id}/escalate`, { reason });
    return res.data;
  },

  // Admin APIs
  async getAllGrievancesAdmin(statusFilter?: string) {
    const query = statusFilter ? `?status_filter=${statusFilter}` : '';
    const res = await api.get<Grievance[]>(`/admin/grievances${query}`);
    return res.data;
  },

  async updateStatusAdmin(id: string, status: string, notes?: string) {
    const res = await api.put<Grievance>(`/admin/grievances/${id}/status`, { status, notes });
    return res.data;
  },

  async getAdminMetrics() {
    const res = await api.get<{
      total_grievances: number;
      pending_count: number;
      in_progress_count: number;
      resolved_count: number;
      escalated_count: number;
      resolution_rate: string;
    }>('/admin/metrics');
    return res.data;
  }
};
