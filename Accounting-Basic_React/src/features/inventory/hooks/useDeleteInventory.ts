import { useMutation, useQueryClient } from '@tanstack/react-query';

import { inventoryApi } from '../services/inventoryApi';
import { inventoryKeys } from './queryKeys';

// RULE-10: Refresh Parent Grid After Child Form Action
export function useDeleteInventory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: inventoryApi.delete,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
  });
}
