import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useSuppliers, useSupplier } from './useSuppliers';

import type { ReactNode } from 'react';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return QueryClientProvider({ client: queryClient, children });
  };
}

describe('useSuppliers', () => {
  it('returns paginated supplier data on success', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useSuppliers({}), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.data).toHaveLength(2);
    expect(result.current.data?.data[0]?.companyName).toBe('Supplier Co');
    expect(result.current.data?.total).toBe(2);
  });

  it('passes search params to the query', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(
      () => useSuppliers({ q: 'Supplier', page: 1, pageSize: 20 }),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toBeDefined();
  });
});

describe('useSupplier', () => {
  it('returns a single supplier by id', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useSupplier('1'), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.companyName).toBe('Supplier Co');
    expect(result.current.data?.registration).toBe('REG-001');
  });

  it('does not fetch when id is empty', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useSupplier(''), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
  });
});
