import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

import type { User } from '@/types/api';

interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      user: null,
      token: null,

      setUser: (user) => {
        set({ user }, false, 'auth/setUser');
      },

      setToken: (token) => {
        set({ token }, false, 'auth/setToken');
      },

      logout: () => {
        set({ user: null, token: null }, false, 'auth/logout');
      },
    }),
    { name: 'auth-store' },
  ),
);
