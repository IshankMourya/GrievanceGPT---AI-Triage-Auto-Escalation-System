import { api } from './api';
import { AIClassificationResult, Department } from '../types/grievance';

export const aiService = {
  async classifyComplaint(text: string, language: string = 'en') {
    const res = await api.post<AIClassificationResult>('/ai/classify', { text, language });
    return res.data;
  },

  async generateDraft(rawText: string, departmentName: string, citizenName?: string) {
    const res = await api.post<{ formal_draft: string }>('/ai/generate-draft', {
      raw_text: rawText,
      department_name: departmentName,
      citizen_name: citizenName || 'Citizen'
    });
    return res.data;
  },

  async getDepartments() {
    const res = await api.get<Department[]>('/ai/departments');
    return res.data;
  }
};
