import { useMutation, useQueryClient } from '@tanstack/react-query';

import { companyApi } from '../services/companyApi';
import { companyKeys } from './queryKeys';

import type { SaveCompanyRequest } from '../types';

export function useSaveCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveCompanyRequest) => companyApi.save(data),
    onSuccess: (savedCompany) => {
      queryClient.setQueryData(companyKeys.detail(), savedCompany);
    },
  });
}
