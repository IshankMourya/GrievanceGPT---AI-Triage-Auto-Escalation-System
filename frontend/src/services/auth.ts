import { api } from './api';
import { User } from '../types/user';
import { TokenResponse } from '../types/api';

export const authService = {
  async register(data: { mobile: string; password: string; name: string; email?: string; aadhaar?: string }) {
    const res = await api.post<User>('/auth/register', data);
    return res.data;
  },

  async login(data: { mobile: string; password: string }) {
    const res = await api.post<TokenResponse>('/auth/login', data);
    if (res.data.access_token) {
      localStorage.setItem('grievance_token', res.data.access_token);
      localStorage.setItem('grievance_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async sendOTP(mobile: string) {
    const res = await api.post<{ message: string; mock_otp: string }>('/auth/send-otp', { mobile });
    return res.data;
  },

  async verifyOTP(mobile: string, otp: string) {
    const res = await api.post<TokenResponse>('/auth/verify-otp', { mobile, otp });
    if (res.data.access_token) {
      localStorage.setItem('grievance_token', res.data.access_token);
      localStorage.setItem('grievance_user', JSON.stringify(res.data.user));
    }
    return res.data;
  },

  async getMe() {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },

  logout() {
    localStorage.removeItem('grievance_token');
    localStorage.removeItem('grievance_user');
  }
};
