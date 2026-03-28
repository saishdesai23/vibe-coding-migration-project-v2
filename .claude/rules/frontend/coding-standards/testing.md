# Testing Standards — React / TypeScript

## Test Stack

| Tool | Purpose |
|---|---|
| Vitest | Test runner and assertion library |
| React Testing Library (RTL) | Component rendering and DOM interaction |
| MSW (Mock Service Worker) | API mocking at the network level |
| Playwright | End-to-end browser testing |
| @testing-library/user-event | Realistic user interaction simulation |

---

## Test File Organization

```
src/
├── features/users/
│   ├── components/
│   │   ├── UserList.tsx
│   │   └── UserList.test.tsx        # Co-located unit test
│   ├── hooks/
│   │   ├── useUsers.ts
│   │   └── useUsers.test.ts
│   └── utils/
│       ├── formatUser.ts
│       └── formatUser.test.ts
├── __tests__/                       # Integration tests
│   ├── user-creation-flow.test.tsx
│   └── search-and-filter.test.tsx
└── e2e/                             # Playwright E2E tests
    ├── login.spec.ts
    └── dashboard.spec.ts
```

### Naming Convention

- Unit tests: `*.test.ts` or `*.test.tsx` — co-located with source.
- Integration tests: `src/__tests__/*.test.tsx` — test cross-component flows.
- E2E tests: `e2e/*.spec.ts` — Playwright specs.

---

## Vitest Configuration

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': resolve(__dirname, './src') },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      thresholds: {
        branches: 80,
        functions: 80,
        lines: 80,
        statements: 80,
      },
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/index.ts',
      ],
    },
  },
});
```

### Test Setup

```typescript
// src/test/setup.ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { server } from './mocks/server';

// MSW server lifecycle
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());
```

---

## Component Testing with RTL

### Standard Test Structure

```typescript
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { UserProfile } from './UserProfile';

describe('UserProfile', () => {
  const defaultProps = {
    user: { id: '1', name: 'Alice', email: 'alice@example.com', role: 'admin' as const },
  };

  it('renders user name and email', () => {
    render(<UserProfile {...defaultProps} />);

    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('alice@example.com')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    render(<UserProfile {...defaultProps} onEdit={onEdit} />);
    await user.click(screen.getByRole('button', { name: /edit/i }));

    expect(onEdit).toHaveBeenCalledOnce();
  });
});
```

### Query Priority (RTL)

Use queries in this priority order:

1. **`getByRole`** — accessible role + name (preferred for all interactive elements)
2. **`getByLabelText`** — form fields
3. **`getByPlaceholderText`** — when label is not available
4. **`getByText`** — static text content
5. **`getByDisplayValue`** — filled form field values
6. **`getByAltText`** — images
7. **`getByTestId`** — last resort only

```typescript
// CORRECT — queries by accessibility role
screen.getByRole('button', { name: /submit/i });
screen.getByRole('heading', { level: 2 });
screen.getByRole('textbox', { name: /email/i });

// WRONG — queries by test ID when a role query would work
screen.getByTestId('submit-button');
```

### Async Testing

```typescript
it('loads and displays users', async () => {
  render(<UserList />);

  // Wait for loading to complete
  expect(screen.getByText(/loading/i)).toBeInTheDocument();

  // Wait for data to appear
  const userCards = await screen.findAllByRole('listitem');
  expect(userCards).toHaveLength(3);
});

it('shows error message on fetch failure', async () => {
  server.use(
    http.get('/api/users', () => HttpResponse.json(null, { status: 500 })),
  );

  render(<UserList />);

  expect(await screen.findByRole('alert')).toHaveTextContent(/failed to load/i);
});
```

---

## API Mocking with MSW

### Handler Setup

```typescript
// src/test/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/users', () => {
    return HttpResponse.json([
      { id: '1', name: 'Alice', email: 'alice@example.com' },
      { id: '2', name: 'Bob', email: 'bob@example.com' },
    ]);
  }),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json();
    return HttpResponse.json({ id: '3', ...body }, { status: 201 });
  }),

  http.delete('/api/users/:id', ({ params }) => {
    return new HttpResponse(null, { status: 204 });
  }),
];
```

### Per-Test Handler Overrides

```typescript
import { server } from '@/test/mocks/server';

it('handles empty user list', async () => {
  server.use(
    http.get('/api/users', () => HttpResponse.json([])),
  );

  render(<UserList />);
  expect(await screen.findByText(/no users found/i)).toBeInTheDocument();
});
```

---

## Hook Testing

```typescript
import { renderHook, waitFor } from '@testing-library/react';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
  it('returns debounced value after delay', async () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'hello', delay: 300 } },
    );

    expect(result.current).toBe('hello');

    rerender({ value: 'world', delay: 300 });
    expect(result.current).toBe('hello'); // Still debouncing

    await waitFor(() => {
      expect(result.current).toBe('world');
    });
  });
});
```

---

## Test Utilities — Wrapper Pattern

```typescript
// src/test/utils.tsx
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
}

interface WrapperProps {
  children: ReactNode;
}

function AllProviders({ children }: WrapperProps) {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export { screen, waitFor } from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
```

---

## Coverage Requirements

| Metric | Minimum | Target |
|---|---|---|
| Line coverage | 80% | 90% |
| Branch coverage | 80% | 85% |
| Function coverage | 80% | 90% |
| Statement coverage | 80% | 90% |

### What Counts Toward Coverage

- Unit tests on business logic, utilities, and hooks.
- Component tests verifying rendering and interaction.
- Integration tests for multi-component flows.

### What Does NOT Need Test Coverage

- Type-only files (`.d.ts`, type exports).
- Configuration files (`vite.config.ts`, `tailwind.config.ts`).
- Barrel exports (`index.ts`).
- Styling files (CSS modules, Tailwind classes).

---

## Test Writing Rules

1. **Test behavior, not implementation.** Assert what the user sees, not internal state.
2. **One assertion focus per test.** Multiple assertions are fine if they test the same behavior.
3. **Use `userEvent` over `fireEvent`.** `userEvent` simulates real browser behavior.
4. **No snapshot tests for components.** They break on every styling change and provide low signal.
5. **Every test must be independent.** No shared mutable state between tests.
6. **Meaningful test names.** Describe the scenario and expected outcome: `it('disables submit button when form is invalid')`.
7. **No `data-testid` for accessible elements.** Use role queries first.
8. **Mock at the network level (MSW), not at the module level.** Module mocks are brittle and couple tests to implementation.
