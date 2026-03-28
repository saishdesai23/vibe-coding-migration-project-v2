import { useMutation, useQueryClient } from '@tanstack/react-query';

import { userApi } from '../services/userApi';
import { userKeys } from './queryKeys';

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userApi.delete,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
