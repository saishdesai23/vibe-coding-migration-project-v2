# React Anti-Patterns — What to Avoid

## Component Anti-Patterns

### 1. Prop Drilling Through Many Levels

**Problem:** Passing props through 3+ intermediate components that don't use them.

```typescript
// ANTI-PATTERN
function App() {
  const [user, setUser] = useState<User | null>(null);
  return <Layout user={user} setUser={setUser} />;
}
function Layout({ user, setUser }: Props) {
  return <Sidebar user={user} setUser={setUser} />;
}
function Sidebar({ user, setUser }: Props) {
  return <UserMenu user={user} onLogout={() => setUser(null)} />;
}
```

**Fix:** Use Context or Zustand for cross-cutting state.

```typescript
// CORRECT
function UserMenu() {
  const { user, logout } = useAuthStore(state => ({
    user: state.user,
    logout: state.logout,
  }));
  return <button onClick={logout}>{user?.name}</button>;
}
```

---

### 2. God Components (Too Many Responsibilities)

**Problem:** A single component handles data fetching, business logic, layout, and interaction.

```typescript
// ANTI-PATTERN — component does everything
function UserDashboard() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  // ... 200+ lines of mixed logic and JSX
}
```

**Fix:** Extract hooks for data, split into container + presentational components.

```typescript
// CORRECT
function UserDashboard() {
  const { data: users, isLoading, error } = useUsers(filters);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  if (isLoading) return <Skeleton />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <>
      <UserFilters onChange={setFilters} />
      <UserList users={users} onSelect={setSelectedUser} />
      {selectedUser && <UserDetailModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
    </>
  );
}
```

---

### 3. Derived State in useState

**Problem:** Storing values that can be computed from existing state or props.

```typescript
// ANTI-PATTERN
function FilteredList({ items, filter }: Props) {
  const [filteredItems, setFilteredItems] = useState(items);

  useEffect(() => {
    setFilteredItems(items.filter(i => i.name.includes(filter)));
  }, [items, filter]);

  return <List items={filteredItems} />;
}
```

**Fix:** Compute during render.

```typescript
// CORRECT
function FilteredList({ items, filter }: Props) {
  const filteredItems = useMemo(
    () => items.filter(i => i.name.includes(filter)),
    [items, filter],
  );
  return <List items={filteredItems} />;
}
```

---

### 4. Premature Memoization

**Problem:** Wrapping everything in `memo`, `useMemo`, `useCallback` without measurement.

```typescript
// ANTI-PATTERN — memoizing trivially cheap operations
const label = useMemo(() => `${firstName} ${lastName}`, [firstName, lastName]);
const handleClick = useCallback(() => setOpen(true), []);
```

**Fix:** Only memoize when:
- The computation is measurably expensive (array sorting, complex transformations).
- Referential stability is needed for `memo()` children or effect dependencies.

---

### 5. Copying Props into State

**Problem:** Using `useState` to mirror a prop, causing sync issues.

```typescript
// ANTI-PATTERN
function EditForm({ initialValues }: Props) {
  const [values, setValues] = useState(initialValues);
  // values and initialValues can diverge silently
}
```

**Fix:** Use a `key` to reset the form when initial values change, or use the prop directly.

```typescript
// CORRECT — key forces remount
<EditForm key={item.id} initialValues={item} />
```

---

### 6. Index as Key in Dynamic Lists

**Problem:** Using array index as `key` for lists where items are added, removed, or reordered.

```typescript
// ANTI-PATTERN
{items.map((item, index) => <Item key={index} data={item} />)}
```

**Fix:** Use a stable unique identifier.

```typescript
// CORRECT
{items.map(item => <Item key={item.id} data={item} />)}
```

---

### 7. Direct State Mutation

**Problem:** Mutating state objects/arrays instead of creating new references.

```typescript
// ANTI-PATTERN
const addItem = (newItem: Item) => {
  items.push(newItem); // Mutates existing array
  setItems(items);     // Same reference — React won't re-render
};
```

**Fix:** Always create new references.

```typescript
// CORRECT
const addItem = (newItem: Item) => {
  setItems(prev => [...prev, newItem]);
};
```

---

## useEffect Anti-Patterns

### 8. useEffect for Event Handling

**Problem:** Using `useEffect` to respond to events instead of handling them directly.

```typescript
// ANTI-PATTERN
const [submitted, setSubmitted] = useState(false);

useEffect(() => {
  if (submitted) {
    sendAnalytics('form_submitted');
    setSubmitted(false);
  }
}, [submitted]);

const handleSubmit = () => setSubmitted(true);
```

**Fix:** Handle side effects directly in the event handler.

```typescript
// CORRECT
const handleSubmit = () => {
  submitForm(data);
  sendAnalytics('form_submitted');
};
```

---

### 9. Missing Cleanup in useEffect

**Problem:** Subscriptions, timers, or fetch requests not cleaned up.

```typescript
// ANTI-PATTERN — memory leak
useEffect(() => {
  const interval = setInterval(fetchData, 5000);
  // No cleanup!
}, []);
```

**Fix:** Always return a cleanup function.

```typescript
// CORRECT
useEffect(() => {
  const interval = setInterval(fetchData, 5000);
  return () => clearInterval(interval);
}, []);
```

---

### 10. Fetch in useEffect (Without Cancellation or Caching)

**Problem:** Manual fetch logic that duplicates what TanStack Query provides.

```typescript
// ANTI-PATTERN
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

useEffect(() => {
  setLoading(true);
  fetch(`/api/users/${id}`)
    .then(res => res.json())
    .then(setData)
    .catch(setError)
    .finally(() => setLoading(false));
}, [id]);
```

**Fix:** Use TanStack Query — handles caching, deduplication, background refetch, error retry.

```typescript
// CORRECT
const { data, isLoading, error } = useUser(id);
```

---

## Rendering Anti-Patterns

### 11. Falsy Value Rendering Bug

**Problem:** Short-circuit evaluation with falsy numbers or empty strings.

```typescript
// ANTI-PATTERN — renders "0" when count is 0
{count && <Badge count={count} />}
```

**Fix:** Use explicit boolean comparison.

```typescript
// CORRECT
{count > 0 && <Badge count={count} />}
```

---

### 12. Deeply Nested Ternaries in JSX

**Problem:** Multi-level ternaries making JSX unreadable.

```typescript
// ANTI-PATTERN
return isLoading ? <Spinner /> : error ? <Error /> : data ? <Content data={data} /> : <Empty />;
```

**Fix:** Use early returns or extract into a separate function.

```typescript
// CORRECT
if (isLoading) return <Spinner />;
if (error) return <Error />;
if (!data) return <Empty />;
return <Content data={data} />;
```

---

### 13. Inline Object/Array Literals as Props

**Problem:** Creating new references on every render, breaking memoization.

```typescript
// ANTI-PATTERN — new object every render
<Map center={{ lat: 0, lng: 0 }} />
<List style={{ marginTop: 10 }} />
```

**Fix:** Hoist constants or memoize.

```typescript
// CORRECT
const DEFAULT_CENTER = { lat: 0, lng: 0 } as const;
<Map center={DEFAULT_CENTER} />
```

---

## Architecture Anti-Patterns

### 14. Business Logic in Components

**Problem:** Complex calculations, transformations, or validation logic living inside components.

**Fix:** Extract to pure utility functions or custom hooks — keeps components focused on rendering.

### 15. Tightly Coupled to Data Shape

**Problem:** Components that assume specific API response structures.

**Fix:** Transform data in the service/hook layer. Components receive a clean, UI-focused interface.

### 16. Shared Mutable Refs for Communication

**Problem:** Using `useRef` to share mutable state between components as a communication channel.

**Fix:** Use proper state management (Context, Zustand) for cross-component communication.
