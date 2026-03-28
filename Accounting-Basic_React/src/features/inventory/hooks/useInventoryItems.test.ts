import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useInventoryItems, useInventoryItem } from './useInventoryItems';

import type { ReactNode } from 'react';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return QueryClientProvider({ client: queryClient, children });
  };
}

describe('useInventoryItems', () => {
  it('returns paginated inventory data on success', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useInventoryItems({}), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.data).toHaveLength(2);
    expect(result.current.data?.data[0]?.productName).toBe('Widget A');
    expect(result.current.data?.total).toBe(2);
  });

  it('passes search params to the query', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useInventoryItems({ q: 'Widget', page: 1, pageSize: 20 }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeDefined();
  });
});

describe('useInventoryItem', () => {
  it('returns a single inventory item by id', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useInventoryItem('1'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.code).toBe('INV-001');
    expect(result.current.data?.productName).toBe('Widget A');
  });

  it('does not fetch when id is empty', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useInventoryItem(''), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
  });
});
