import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useCreateInventory } from './useCreateInventory';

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

describe('useCreateInventory', () => {
  it('provides mutateAsync function', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useCreateInventory(), { wrapper });

    expect(result.current.mutateAsync).toBeDefined();
    expect(typeof result.current.mutateAsync).toBe('function');
  });

  it('creates an inventory item successfully', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useCreateInventory(), { wrapper });

    result.current.mutate({
      code: 'INV-003',
      productName: 'Widget C',
      supplierId: '1',
      quantity: 25,
      unitPrice: 3000,
      unitTax: 300,
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.id).toBe('3');
  });
});
