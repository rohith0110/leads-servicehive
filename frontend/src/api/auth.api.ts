import { api } from '@/lib/axios';
import type { ApiSuccess, User, UserRole } from '@/types';

export interface AuthPayload {
  user: User;
  token: string;
}

export interface RegisterBody {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginBody {
  email: string;
  password: string;
}

export const authApi = {
  async register(body: RegisterBody): Promise<AuthPayload> {
    const { data } = await api.post<ApiSuccess<AuthPayload>>('/auth/register', body);
    return data.data;
  },

  async login(body: LoginBody): Promise<AuthPayload> {
    const { data } = await api.post<ApiSuccess<AuthPayload>>('/auth/login', body);
    return data.data;
  },

  async me(): Promise<User> {
    const { data } = await api.get<ApiSuccess<{ user: User }>>('/auth/me');
    return data.data.user;
  },
};
