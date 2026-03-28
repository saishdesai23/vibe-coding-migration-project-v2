import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supplierApi } from '../services/supplierApi';
import { supplierKeys } from './queryKeys';

import type { UpdateSupplierRequest } from '../types';

export function useUpdateSupplier(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateSupplierRequest) => supplierApi.update(id, data),
    onSuccess: (updatedSupplier) => {
      queryClient.setQueryData(supplierKeys.detail(id), updatedSupplier);
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
    },
  });
}
