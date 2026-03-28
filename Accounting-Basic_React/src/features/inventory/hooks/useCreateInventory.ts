import { useMutation, useQueryClient } from '@tanstack/react-query';

import { inventoryApi } from '../services/inventoryApi';
import { inventoryKeys } from './queryKeys';

import type { CreateInventoryRequest } from '../types';

export function useCreateInventory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateInventoryRequest) => inventoryApi.create(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
  });
}
