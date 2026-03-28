import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { inventoryApi } from '../services/inventoryApi';
import { inventoryKeys } from './queryKeys';

import type { InventorySearchParams } from '../types';

export function useInventoryItems(params: InventorySearchParams) {
  return useQuery({
    queryKey: inventoryKeys.list(params),
    queryFn: () => inventoryApi.list(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useInventoryItem(id: string) {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => inventoryApi.getById(id),
    enabled: !!id,
  });
}
