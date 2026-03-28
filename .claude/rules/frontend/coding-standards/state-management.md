# State Management Standards — React / TypeScript

## State Categories

| Category | Scope | Tool | Examples |
|---|---|---|---|
| Local UI state | Single component | `useState`, `useReducer` | Form input, toggle, modal open/close |
| Shared UI state | Component subtree | Context + `useReducer` | Theme, sidebar collapsed, wizard step |
| Server state | Cache of remote data | TanStack Query (React Query) | User list, order details, search results |
| URL state | Browser address bar | React Router search params | Filters, pagination, active tab |
| Global app state | Entire app | Zustand | Auth session, feature flags, notifications |

### Decision Rule

1. Can it be derived from props or other state? → **Compute it, don't store it.**
2. Does only one component need it? → **`useState` / `useReducer`.**
3. Does a subtree need it, and it changes rarely? → **Context.**
4. Is it fetched from a server? → **TanStack Query.**
5. Is it reflected in the URL? → **URL search params.**
6. Everything else → **Zustand.**

---

## Server State — TanStack Query

### Standard Query Pattern

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Query keys — structured as tuples
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (filters: UserFilters) => [...userKeys.lists(), filters] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

// Query hook
export function useUsers(filters: UserFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => api.users.list(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Mutation with cache invalidation
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateUserInput) => api.users.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
```

### Query Configuration Defaults

```typescript
// src/lib/queryClient.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,         // 1 minute
      gcTime: 5 * 60 * 1000,        // 5 minutes garbage collection
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
```

### Rules

- Every query must have a structured query key (use factory pattern above).
- Set `staleTime` per query — do not rely on the global default for all queries.
- Mutations must invalidate related queries on success.
- Use `select` option to transform server data into the shape components need.
- Never put TanStack Query data into Zustand — that duplicates cache.

---

## Global App State — Zustand

### Store Definition

```typescript
// src/stores/authStore.ts
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      user: null,
      token: null,

      login: async (credentials) => {
        const { user, token } = await api.auth.login(credentials);
        set({ user, token }, false, 'auth/login');
      },

      logout: () => {
        set({ user: null, token: null }, false, 'auth/logout');
      },
    }),
    { name: 'auth-store' },
  ),
);
```

### Selector Pattern — Prevent Unnecessary Re-Renders

```typescript
// CORRECT — component only re-renders when `user` changes
const user = useAuthStore(state => state.user);

// WRONG — re-renders on ANY store change
const { user } = useAuthStore();
```

### Rules

- One store per domain concern (auth, notifications, preferences).
- Keep stores small and focused — if a store exceeds ~10 state fields, split it.
- Always use selectors — never destructure the entire store.
- Use `devtools` middleware in development for debugging.
- Actions live inside the store, not in components.
- Never store server-fetched data in Zustand — use TanStack Query.

---

## Context — For Dependency Injection and Rare-Update State

### When to Use Context

- Theme, locale, or configuration that changes infrequently.
- Dependency injection (e.g., API client, analytics tracker).
- Compound component internal state (Tabs, Accordion).

### When NOT to Use Context

- Frequently updating state (causes re-renders of all consumers).
- Server data (use TanStack Query).
- State that could be URL params.

### Standard Pattern

```typescript
// src/contexts/FeatureFlagContext.tsx
import { createContext, useContext } from 'react';

interface FeatureFlags {
  newDashboard: boolean;
  betaExport: boolean;
}

const FeatureFlagContext = createContext<FeatureFlags | null>(null);

export function useFeatureFlags(): FeatureFlags {
  const ctx = useContext(FeatureFlagContext);
  if (!ctx) throw new Error('useFeatureFlags must be within FeatureFlagProvider');
  return ctx;
}

export function FeatureFlagProvider({
  flags,
  children,
}: {
  flags: FeatureFlags;
  children: ReactNode;
}) {
  return (
    <FeatureFlagContext.Provider value={flags}>
      {children}
    </FeatureFlagContext.Provider>
  );
}
```

---

## URL State — React Router

### Search Params for Filterable/Shareable State

```typescript
import { useSearchParams } from 'react-router-dom';

export function useListFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = {
    page: Number(searchParams.get('page')) || 1,
    search: searchParams.get('q') ?? '',
    status: searchParams.get('status') as Status | null,
  };

  const setFilters = (updates: Partial<typeof filters>) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([key, value]) => {
        if (value == null || value === '') {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      return next;
    });
  };

  return { filters, setFilters };
}
```

### Rules

- If a piece of state should survive a page refresh or be shareable via URL, it belongs in URL search params.
- URL params feed into TanStack Query keys so queries refetch on param change.
- Validate URL params at the boundary (Zod schema).

---

## Form State

### React Hook Form + Zod

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const CreateUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  role: z.enum(['admin', 'editor', 'viewer']),
});

type CreateUserFormData = z.infer<typeof CreateUserSchema>;

export function CreateUserForm({ onSubmit }: { onSubmit: (data: CreateUserFormData) => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(CreateUserSchema),
    defaultValues: { name: '', email: '', role: 'viewer' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('name')} />
      {errors.name && <span>{errors.name.message}</span>}
      {/* ... */}
    </form>
  );
}
```

### Rules

- All forms use React Hook Form with Zod resolver.
- Validation schemas are defined separately and exported for reuse.
- Form state lives in React Hook Form — never duplicate into useState or Zustand.
- Submit handlers receive validated, typed data.
