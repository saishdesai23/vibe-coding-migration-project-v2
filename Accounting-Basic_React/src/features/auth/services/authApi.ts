import { api } from '@/lib/api/client';
import { useAuthStore } from '@/stores/authStore';

import { LoginResponseSchema, RefreshResponseSchema } from '../types';

import type { LoginRequest, LoginResponse } from '../types';

export const authApi = {
  // OP: Login — completing non-functional SCR-02
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const data = await api.post('/auth/login', credentials);
    const response = LoginResponseSchema.parse(data);

    // Store access token in-memory (Zustand) — NEVER localStorage
    useAuthStore.getState().setToken(response.accessToken);
    useAuthStore.getState().setUser(response.user);

    return response;
  },

  refresh: async (): Promise<string> => {
    const data = await api.post('/auth/refresh');
    const { accessToken } = RefreshResponseSchema.parse(data);
    useAuthStore.getState().setToken(accessToken);
    return accessToken;
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } finally {
      useAuthStore.getState().logout();
    }
  },
};
