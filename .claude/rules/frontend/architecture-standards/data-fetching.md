# Data Fetching & API Layer — React / TypeScript

## Architecture Overview

```
Component → Custom Hook → TanStack Query → API Client → Server
              │                  │               │
              │                  │               └── Error wrapping, auth headers
              │                  └── Caching, dedup, background refresh
              └── UI state (loading, error, data)
```

---

## API Client

### HTTP Client Setup

```typescript
// src/lib/api/client.ts
import { ApiError } from './errors';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { body, params, headers: customHeaders, ...init } = options;

  const url = new URL(`${BASE_URL}${endpoint}`, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.set(key, String(value));
    });
  }

  const token = getStoredToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...customHeaders,
  };

  const response = await fetch(url.toString(), {
    ...init,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new ApiError(response.status, errorBody.code ?? 'UNKNOWN', errorBody.message ?? response.statusText, errorBody.details);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  get: <T>(url: string, opts?: RequestOptions) => request<T>(url, { ...opts, method: 'GET' }),
  post: <T>(url: string, body?: unknown, opts?: RequestOptions) => request<T>(url, { ...opts, method: 'POST', body }),
  put: <T>(url: string, body?: unknown, opts?: RequestOptions) => request<T>(url, { ...opts, method: 'PUT', body }),
  patch: <T>(url: string, body?: unknown, opts?: RequestOptions) => request<T>(url, { ...opts, method: 'PATCH', body }),
  delete: <T>(url: string, opts?: RequestOptions) => request<T>(url, { ...opts, method: 'DELETE' }),
};
```

---

## API Service Layer

### Service Pattern (Per Feature)

```typescript
// src/features/users/services/userApi.ts
import { api } from '@/lib/api/client';
import { UserSchema, UserListSchema } from '../types';
import type { User, CreateUserInput, UpdateUserInput, UserFilters } from '../types';

export const userApi = {
  list: async (filters?: UserFilters): Promise<User[]> => {
    const data = await api.get('/users', { params: filters });
    return UserListSchema.parse(data);
  },

  getById: async (id: string): Promise<User> => {
    const data = await api.get(`/users/${id}`);
    return UserSchema.parse(data);
  },

  create: async (input: CreateUserInput): Promise<User> => {
    const data = await api.post('/users', input);
    return UserSchema.parse(data);
  },

  update: async (id: string, input: UpdateUserInput): Promise<User> => {
    const data = await api.patch(`/users/${id}`, input);
    return UserSchema.parse(data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
```

### Rules

- Every API response is validated with Zod at the service layer.
- Services are pure async functions — no hooks, no side effects.
- Services are grouped by feature domain.

---

## TanStack Query Integration

### Query Key Factory

```typescript
// src/features/users/hooks/queryKeys.ts
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: UserFilters) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};
```

### Query Hooks

```typescript
// src/features/users/hooks/useUsers.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../services/userApi';
import { userKeys } from './queryKeys';

export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => userApi.list(filters),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => userApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useUpdateUser(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUserInput) => userApi.update(id, input),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(userKeys.detail(id), updatedUser);
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
```

---

## Optimistic Updates

```typescript
export function useToggleFavorite(itemId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => itemApi.toggleFavorite(itemId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: itemKeys.detail(itemId) });
      const previous = queryClient.getQueryData<Item>(itemKeys.detail(itemId));

      queryClient.setQueryData<Item>(itemKeys.detail(itemId), old =>
        old ? { ...old, isFavorite: !old.isFavorite } : old,
      );

      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(itemKeys.detail(itemId), context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.detail(itemId) });
    },
  });
}
```

---

## Pagination

### Cursor-Based (Preferred)

```typescript
import { useInfiniteQuery } from '@tanstack/react-query';

export function useInfiniteUsers() {
  return useInfiniteQuery({
    queryKey: userKeys.lists(),
    queryFn: ({ pageParam }) => userApi.list({ cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
```

### Offset-Based

```typescript
export function usePaginatedUsers(page: number, pageSize: number = 20) {
  return useQuery({
    queryKey: userKeys.list({ page, pageSize }),
    queryFn: () => userApi.list({ page, pageSize }),
    placeholderData: keepPreviousData,
  });
}
```

---

## Prefetching

```typescript
// Prefetch on hover
function UserListItem({ user }: { user: UserSummary }) {
  const queryClient = useQueryClient();

  return (
    <Link
      to={ROUTES.userDetail(user.id)}
      onMouseEnter={() => {
        queryClient.prefetchQuery({
          queryKey: userKeys.detail(user.id),
          queryFn: () => userApi.getById(user.id),
          staleTime: 60 * 1000,
        });
      }}
    >
      {user.name}
    </Link>
  );
}
```

---

## Global Query Error Handling

```typescript
// src/lib/queryClient.ts
import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { ApiError } from '@/lib/api/errors';

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof ApiError && error.isAuthError) {
        useAuthStore.getState().logout();
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (error instanceof ApiError && error.isAuthError) {
        useAuthStore.getState().logout();
      }
    },
  }),
});
```

---

## Rules

1. **All server data flows through TanStack Query** — never `useState` + `useEffect` for fetching.
2. **API responses are validated with Zod at the service layer** — components receive typed data.
3. **Query keys use the factory pattern** — structured, composable, invalidation-friendly.
4. **Mutations invalidate related queries** — stale data never persists after a write.
5. **The API client handles auth headers centrally** — components never manage tokens.
6. **No direct `fetch()` calls in components** — all HTTP goes through the API client.
