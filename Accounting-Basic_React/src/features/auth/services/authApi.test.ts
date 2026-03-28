import { describe, it, expect, beforeEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { act } from '@testing-library/react';

import { server } from '@/test/mocks/server';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from './authApi';

describe('authApi', () => {
  beforeEach(() => {
    act(() => {
      useAuthStore.getState().logout();
    });
  });

  describe('login', () => {
    it('stores token and user on successful login', async () => {
      const result = await authApi.login({ username: 'admin', password: 'pass123' });
      expect(result.user.username).toBe('admin');
      expect(result.accessToken).toBe('mock-access-token');
      expect(useAuthStore.getState().token).toBe('mock-access-token');
      expect(useAuthStore.getState().user?.username).toBe('admin');
    });

    it('throws on invalid credentials', async () => {
      server.use(
        http.post('/api/auth/login', () => {
          return HttpResponse.json({ code: 'UNAUTHORIZED', message: 'Invalid' }, { status: 401 });
        }),
      );
      await expect(authApi.login({ username: 'wrong', password: 'wrong' })).rejects.toThrow();
    });
  });

  describe('refresh', () => {
    it('updates token on refresh', async () => {
      const newToken = await authApi.refresh();
      expect(newToken).toBe('mock-refreshed-token');
      expect(useAuthStore.getState().token).toBe('mock-refreshed-token');
    });
  });

  describe('logout', () => {
    it('clears auth state', async () => {
      // Setup initial auth state
      act(() => {
        useAuthStore.getState().setToken('old-token');
        useAuthStore.getState().setUser({ id: 1, username: 'admin', role: 'admin', isActive: true, createdAt: '', updatedAt: '' });
      });

      await authApi.logout();
      expect(useAuthStore.getState().token).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
    });

    it('clears auth state even if logout API fails', async () => {
      act(() => {
        useAuthStore.getState().setToken('old-token');
      });

      server.use(
        http.post('/api/auth/logout', () => {
          return HttpResponse.json({ code: 'ERROR', message: 'fail' }, { status: 500 });
        }),
      );

      // try/finally in authApi.logout re-throws after clearing state
      try {
        await authApi.logout();
      } catch {
        // Expected to throw
      }
      expect(useAuthStore.getState().token).toBeNull();
    });
  });
});
