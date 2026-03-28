import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { supplierApi } from '../services/supplierApi';
import { supplierKeys } from './queryKeys';

import type { SupplierSearchParams } from '../types';

export function useSuppliers(params: SupplierSearchParams) {
  return useQuery({
    queryKey: supplierKeys.list(params),
    queryFn: () => supplierApi.list(params),
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: supplierKeys.detail(id),
    queryFn: () => supplierApi.getById(id),
    enabled: !!id,
  });
}
