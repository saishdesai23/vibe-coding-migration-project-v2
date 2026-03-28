import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supplierApi } from '../services/supplierApi';
import { supplierKeys } from './queryKeys';

import type { CreateSupplierRequest } from '../types';

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSupplierRequest) => supplierApi.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
    },
  });
}
