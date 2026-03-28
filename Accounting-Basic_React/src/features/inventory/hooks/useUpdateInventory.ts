import { useMutation, useQueryClient } from '@tanstack/react-query';

import { inventoryApi } from '../services/inventoryApi';
import { inventoryKeys } from './queryKeys';

import type { UpdateInventoryRequest } from '../types';

export function useUpdateInventory(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateInventoryRequest) => inventoryApi.update(id, data),
    onSuccess: (updatedItem) => {
      queryClient.setQueryData(inventoryKeys.detail(id), updatedItem);
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
  });
}
