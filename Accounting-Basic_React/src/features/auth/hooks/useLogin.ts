import { useMutation } from '@tanstack/react-query';

import { authApi } from '../services/authApi';

import type { LoginRequest } from '../types';

export function useLogin() {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authApi.login(credentials),
  });
}
