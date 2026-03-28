import { describe, it, expect, beforeEach } from 'vitest';
import { act } from '@testing-library/react';

import { useAuthStore } from './authStore';
import { createMockUser } from '@/test/mocks/factories';

describe('authStore', () => {
  beforeEach(() => {
    act(() => {
      useAuthStore.getState().logout();
    });
  });

  it('starts with null user and token', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  it('setUser stores user', () => {
    const mockUser = createMockUser();
    act(() => {
      useAuthStore.getState().setUser(mockUser);
    });
    expect(useAuthStore.getState().user).toEqual(mockUser);
  });

  it('setToken stores token', () => {
    act(() => {
      useAuthStore.getState().setToken('test-token');
    });
    expect(useAuthStore.getState().token).toBe('test-token');
  });

  it('logout clears user and token', () => {
    act(() => {
      useAuthStore.getState().setUser(createMockUser());
      useAuthStore.getState().setToken('test-token');
    });
    expect(useAuthStore.getState().user).not.toBeNull();

    act(() => {
      useAuthStore.getState().logout();
    });
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().token).toBeNull();
  });
});
