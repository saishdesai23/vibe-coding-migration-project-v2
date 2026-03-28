import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userApi } from '../services/userApi';
import { userKeys } from './queryKeys';

import type { UpdateUserRequest } from '../types';

export function useUpdateUser(id: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateUserRequest) => userApi.update(id, data),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(userKeys.detail(id), updatedUser);
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
