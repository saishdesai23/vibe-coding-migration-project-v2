import { useQuery } from '@tanstack/react-query';

import { companyApi } from '../services/companyApi';
import { companyKeys } from './queryKeys';

export function useCompany() {
  return useQuery({
    queryKey: companyKeys.detail(),
    queryFn: companyApi.get,
    staleTime: 30 * 60 * 1000, // 30 minutes — rarely changes
  });
}
