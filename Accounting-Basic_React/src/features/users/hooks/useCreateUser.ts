import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userApi } from '../services/userApi';
import { userKeys } from './queryKeys';

import type { CreateUserRequest } from '../types';

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserRequest) => userApi.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
