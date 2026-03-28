import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useCreateSupplier } from './useCreateSupplier';

import type { ReactNode } from 'react';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return QueryClientProvider({ client: queryClient, children });
  };
}

describe('useCreateSupplier', () => {
  it('provides mutateAsync function', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useCreateSupplier(), { wrapper });

    expect(result.current.mutateAsync).toBeDefined();
    expect(typeof result.current.mutateAsync).toBe('function');
  });

  it('creates a supplier successfully', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useCreateSupplier(), { wrapper });

    result.current.mutate({
      companyName: 'New Supplier',
      registration: 'REG-003',
      companyAddress: '789 Elm St',
      companyTelephone: '555-0300',
      cashFlow: 100000,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.id).toBe('3');
  });
});
