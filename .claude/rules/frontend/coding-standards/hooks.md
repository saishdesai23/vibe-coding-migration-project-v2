# React Hooks Standards — TypeScript

## Rules of Hooks

1. **Only call hooks at the top level** — never inside loops, conditions, or nested functions.
2. **Only call hooks from React function components or custom hooks** — never from plain functions.
3. **Custom hooks must start with `use`** — this triggers the linter rules.

---

## Built-in Hooks Usage Guide

### useState

```typescript
// Simple state
const [count, setCount] = useState(0);

// Complex state — use initializer function for expensive computation
const [data, setData] = useState<User[]>(() => parseInitialData(rawData));

// State updates that depend on previous state — use callback form
setCount(prev => prev + 1);
setItems(prev => [...prev, newItem]);
```

**Rules:**
- Type generic explicitly when initial value does not convey the full type (e.g., `useState<User | null>(null)`).
- Never mutate state directly — always return new references.
- Batch related state into a single object or use `useReducer` for complex state transitions.

### useEffect

```typescript
useEffect(() => {
  const controller = new AbortController();

  async function fetchData() {
    const response = await fetch(`/api/users/${id}`, {
      signal: controller.signal,
    });
    const data = await response.json();
    setUser(data);
  }

  fetchData();

  return () => controller.abort();
}, [id]);
```

**Rules:**
- Always include a cleanup function for subscriptions, timers, and fetch requests.
- Keep dependency arrays accurate — never suppress `react-hooks/exhaustive-deps`.
- Do not use `useEffect` for state derivation — use `useMemo` or compute during render.
- Do not use `useEffect` for event handlers — handle events directly.

### useReducer — For Complex State Machines

```typescript
type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: User[] }
  | { type: 'FETCH_ERROR'; error: Error }
  | { type: 'SELECT_USER'; userId: string };

interface State {
  users: User[];
  selectedUserId: string | null;
  loading: boolean;
  error: Error | null;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, users: action.payload };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.error };
    case 'SELECT_USER':
      return { ...state, selectedUserId: action.userId };
  }
}

const [state, dispatch] = useReducer(reducer, initialState);
```

**When to use `useReducer` over `useState`:**
- State transitions depend on previous state plus an action type.
- Multiple state variables change together on a single event.
- State logic is complex enough to warrant a testable pure function.

### useContext

```typescript
interface ThemeContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
```

**Rules:**
- Always create a typed custom hook wrapper for each context.
- Throw a descriptive error when context is used outside its provider.
- Split contexts by update frequency — separate rarely-changing config from frequently-changing state.

### useRef

```typescript
// DOM reference
const inputRef = useRef<HTMLInputElement>(null);

// Mutable instance value (not rendered)
const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
const prevValueRef = useRef<string>(undefined);
```

**Rules:**
- Use `null` initial for DOM refs, `undefined` for mutable values.
- Never read or write `ref.current` during render — only in effects and event handlers.

### useMemo and useCallback

```typescript
// Expensive computation
const sortedItems = useMemo(
  () => items.toSorted((a, b) => a.name.localeCompare(b.name)),
  [items],
);

// Stable callback for child props
const handleSelect = useCallback(
  (id: string) => dispatch({ type: 'SELECT_USER', userId: id }),
  [],
);
```

**Rules:**
- Do not memoize trivially cheap operations.
- Add memoization when: (a) computation is measurably expensive, or (b) referential stability is needed for `memo()` children or effect dependencies.

---

## Custom Hook Standards

### Naming and Structure

```typescript
// File: src/hooks/useDebounce.ts

import { useState, useEffect } from 'react';

/**
 * Debounces a value by the specified delay.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
```

### Return Type Conventions

| Pattern | When to Use | Example |
|---|---|---|
| Single value | Hook returns one computed value | `useDebounce` → `T` |
| Tuple `[value, setter]` | Mirrors `useState` API | `useToggle` → `[boolean, () => void]` |
| Object | Multiple related values | `useAuth` → `{ user, login, logout, isLoading }` |
| Discriminated union | Async states | `useQuery` → `{ status, data?, error? }` |

### Common Custom Hook Patterns

#### useToggle

```typescript
export function useToggle(initial = false): [boolean, () => void] {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue(v => !v), []);
  return [value, toggle];
}
```

#### useLocalStorage

```typescript
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}
```

#### useMediaQuery

```typescript
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
```

---

## Hook Anti-Patterns

| Anti-Pattern | Problem | Fix |
|---|---|---|
| `useEffect` for derived state | Unnecessary re-render cycle | Compute during render or `useMemo` |
| Missing cleanup in `useEffect` | Memory leaks, stale callbacks | Always return cleanup function |
| Object/array literal in deps | Infinite re-render loop | `useMemo` the dependency or restructure |
| `// eslint-disable exhaustive-deps` | Stale closures, subtle bugs | Fix the dependency array properly |
| Calling hooks conditionally | Breaks React hook ordering | Move condition inside the hook |
| `useState` + `useEffect` to sync props | Prop mirroring is fragile | Derive from props directly or lift state |
