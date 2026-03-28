import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useUpdateInventory } from './useUpdateInventory';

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

describe('useUpdateInventory', () => {
  it('provides mutateAsync function', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUpdateInventory('1'), { wrapper });

    expect(result.current.mutateAsync).toBeDefined();
    expect(typeof result.current.mutateAsync).toBe('function');
  });

  it('updates an inventory item successfully', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUpdateInventory('1'), { wrapper });

    result.current.mutate({ quantity: 200 });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.id).toBe('1');
    expect(result.current.data?.quantity).toBe(200);
  });
});
