import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useUsers, useUser } from './useUsers';

import type { ReactNode } from 'react';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return QueryClientProvider({ client: queryClient, children });
  };
}

describe('useUsers', () => {
  it('returns user list on success', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUsers(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data).toHaveLength(2);
    expect(result.current.data?.[0]?.username).toBe('admin');
    expect(result.current.data?.[1]?.username).toBe('editor1');
  });
});

describe('useUser', () => {
  it('returns a single user by id', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUser(1), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.username).toBe('admin');
    expect(result.current.data?.role).toBe('admin');
  });

  it('does not fetch when id is 0', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUser(0), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
  });

  it('does not fetch when id is negative', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUser(-1), { wrapper });

    expect(result.current.fetchStatus).toBe('idle');
  });
});
