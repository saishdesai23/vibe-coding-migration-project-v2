# Architecture Anti-Patterns — React / TypeScript

## Structural Anti-Patterns

### 1. Layer-First File Organization

**Problem:** Grouping files by technical layer (all components together, all hooks together)
instead of by feature. This scatters related code across the tree.

```
# ANTI-PATTERN
src/
├── components/
│   ├── UserList.tsx
│   ├── OrderList.tsx
│   ├── ProductCard.tsx
│   └── ... (hundreds of files)
├── hooks/
│   ├── useUsers.ts
│   ├── useOrders.ts
│   └── ...
├── services/
│   ├── userApi.ts
│   ├── orderApi.ts
│   └── ...
```

**Fix:** Feature-first organization. Each feature is self-contained.

```
# CORRECT
src/features/
├── users/
│   ├── components/UserList.tsx
│   ├── hooks/useUsers.ts
│   └── services/userApi.ts
├── orders/
│   ├── components/OrderList.tsx
│   ├── hooks/useOrders.ts
│   └── services/orderApi.ts
```

---

### 2. Mega-Store (Single Global Store)

**Problem:** One massive Zustand/Redux store holding all application state — server state,
UI state, form state, route state — everything in one place.

**Consequences:**
- Unnecessary re-renders across unrelated features.
- Difficult to test individual features in isolation.
- State shape becomes unwieldy and hard to reason about.

**Fix:** Split state by concern:
- **Server state** → TanStack Query (not in any store)
- **URL state** → React Router search params
- **Form state** → React Hook Form
- **Feature UI state** → Small, focused Zustand stores
- **Theme/locale** → Context

---

### 3. No Module Boundaries

**Problem:** Any file can import from any other file's internals.

```typescript
// ANTI-PATTERN — reaching into another feature's internals
import { normalizeUserName } from '@/features/users/utils/normalizeUserName';
import { UserListItem } from '@/features/users/components/UserListItem';
```

**Consequences:**
- Impossible to refactor a feature without breaking others.
- No clear public API for features.
- Circular dependencies emerge silently.

**Fix:** Every feature exposes a barrel `index.ts` with its public API. Internal files
are never imported from outside. Enforce with ESLint `import/no-internal-modules`.

---

### 4. Prop Interfaces That Mirror API Responses

**Problem:** Using raw API response types as component prop interfaces, coupling
UI components to backend data shapes.

```typescript
// ANTI-PATTERN
interface UserCardProps {
  user: ApiUserResponse; // API shape leaks into UI
}
```

**Fix:** Define UI-specific prop types. Transform API data in the hook/service layer.

```typescript
// CORRECT
interface UserCardProps {
  name: string;
  avatarUrl: string;
  role: UserRole;
}
```

---

### 5. Monolithic Page Components

**Problem:** Route-level components that contain all logic, data fetching, and UI for an entire page.

**Fix:** Route components are thin orchestrators that compose feature components:

```typescript
// CORRECT — thin page component
function UsersPage() {
  return (
    <PageLayout title="Users">
      <UserFilters />
      <UserList />
      <UserPagination />
    </PageLayout>
  );
}
```

---

## Data Flow Anti-Patterns

### 6. Duplicating Server State in Client State

**Problem:** Fetching data with TanStack Query then copying it into Zustand or useState.

```typescript
// ANTI-PATTERN
const { data: users } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });
const setUsers = useUserStore(state => state.setUsers);

useEffect(() => {
  if (users) setUsers(users); // Duplicate source of truth
}, [users]);
```

**Fix:** TanStack Query IS the cache. Components read from it directly. Zustand is only
for client-only state (UI preferences, auth session, notifications).

---

### 7. Cascading API Calls Without Proper Dependencies

**Problem:** Multiple `useQuery` calls where query B depends on query A's result,
but both fire immediately.

```typescript
// ANTI-PATTERN — orderQuery fires before userQuery resolves
const { data: user } = useQuery({ queryKey: ['user', id], queryFn: () => getUser(id) });
const { data: orders } = useQuery({ queryKey: ['orders', user?.id], queryFn: () => getOrders(user!.id) });
```

**Fix:** Use the `enabled` option.

```typescript
// CORRECT
const { data: user } = useQuery({ queryKey: ['user', id], queryFn: () => getUser(id) });
const { data: orders } = useQuery({
  queryKey: ['orders', user?.id],
  queryFn: () => getOrders(user!.id),
  enabled: !!user?.id, // Only runs after user is loaded
});
```

---

### 8. Event Bus / PubSub for Component Communication

**Problem:** Using a custom event emitter to communicate between components.

**Consequences:**
- Implicit data flow that is invisible in the component tree.
- Impossible to trace cause and effect during debugging.
- Not compatible with React's rendering model.

**Fix:** Use React's data flow: props down, callbacks up, shared state in stores/context.

---

## Testing Anti-Patterns

### 9. Testing Implementation Details

**Problem:** Tests that assert on internal state, hook return values, or component internals.

```typescript
// ANTI-PATTERN
expect(component.state.isOpen).toBe(true);
expect(useMyHook.mock.calls[0][0]).toEqual(expectedArgs);
```

**Fix:** Test what the user sees and does.

```typescript
// CORRECT
await user.click(screen.getByRole('button', { name: /open/i }));
expect(screen.getByRole('dialog')).toBeInTheDocument();
```

---

### 10. Module-Level Mocking Instead of Network-Level

**Problem:** Using `vi.mock()` to replace entire modules.

```typescript
// ANTI-PATTERN
vi.mock('@/features/users/services/userApi', () => ({
  userApi: { list: vi.fn().mockResolvedValue(mockUsers) },
}));
```

**Consequences:**
- Tests are coupled to import paths and module structure.
- Refactoring imports breaks tests even if behavior is unchanged.
- Doesn't test the actual HTTP client, error handling, or Zod validation.

**Fix:** Use MSW to mock at the network level.

```typescript
// CORRECT
server.use(
  http.get('/api/users', () => HttpResponse.json(mockUsers)),
);
```

---

## Performance Anti-Patterns

### 11. Rendering Entire Lists Without Virtualization

**Problem:** Rendering 500+ DOM nodes for a long list.

**Fix:** Use `@tanstack/react-virtual` for lists exceeding ~100 items.

---

### 12. Uncontrolled Re-Render Cascades

**Problem:** A context or store update triggers re-renders in dozens of components.

**Fix:**
- Split contexts by update frequency.
- Use Zustand selectors to subscribe only to needed slices.
- Profile with React DevTools to identify unnecessary re-renders.

---

### 13. Eager Loading All Routes

**Problem:** Importing all page components at the top level.

```typescript
// ANTI-PATTERN
import { Dashboard } from '@/pages/Dashboard';
import { Settings } from '@/pages/Settings';
import { UserList } from '@/pages/UserList';
```

**Fix:** Lazy-load all route components.

```typescript
// CORRECT
{ path: '/dashboard', lazy: () => import('@/pages/Dashboard') }
```

---

## Security Anti-Patterns

### 14. Storing Tokens in localStorage

**Problem:** localStorage is accessible to any JavaScript on the page, including XSS payloads.

**Fix:** Use httpOnly cookies (set by server) or in-memory storage (Zustand). See `security.md`.

---

### 15. Client-Side Only Authorization

**Problem:** Hiding UI elements but not enforcing permissions on the server.

```typescript
// ANTI-PATTERN — security by obscurity
{user.role === 'admin' && <DeleteButton />}
// Server still accepts DELETE from any authenticated user
```

**Fix:** Client-side checks are UX only. Server must enforce all authorization rules independently.

---

### 16. Trusting API Responses Without Validation

**Problem:** Assuming the server always returns the expected shape.

```typescript
// ANTI-PATTERN
const users = await fetch('/api/users').then(r => r.json()) as User[];
```

**Fix:** Validate every API response with Zod at the service layer.

```typescript
// CORRECT
const data = await fetch('/api/users').then(r => r.json());
const users = UserListSchema.parse(data);
```
