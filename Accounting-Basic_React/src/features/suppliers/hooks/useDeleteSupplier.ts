import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supplierApi } from '../services/supplierApi';
import { supplierKeys } from './queryKeys';

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: supplierApi.delete,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
    },
  });
}
