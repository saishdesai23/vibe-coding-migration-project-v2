import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, it, expect } from 'vitest';

import { useUpdateUser } from './useUpdateUser';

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

describe('useUpdateUser', () => {
  it('provides mutateAsync function', () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUpdateUser(1), { wrapper });

    expect(result.current.mutateAsync).toBeDefined();
    expect(typeof result.current.mutateAsync).toBe('function');
  });

  it('updates a user successfully', async () => {
    const wrapper = createWrapper();
    const { result } = renderHook(() => useUpdateUser(1), { wrapper });

    result.current.mutate({ role: 'editor' });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toBeDefined();
    expect(result.current.data?.id).toBe(1);
    expect(result.current.data?.role).toBe('editor');
  });
});
