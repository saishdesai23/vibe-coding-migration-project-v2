import { useQuery } from '@tanstack/react-query';

import { userApi } from '../services/userApi';
import { userKeys } from './queryKeys';

export function useUsers() {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: userApi.list,
    staleTime: 60 * 1000,
  });
}

export function useUser(id: number) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userApi.getById(id),
    enabled: id > 0,
  });
}
