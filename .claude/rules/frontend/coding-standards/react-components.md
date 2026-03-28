# React Component Standards — TypeScript

## Component Declaration

### Use Function Components Exclusively

Class components are not permitted in new code. All components use function syntax.

```typescript
// Standard component
export function UserProfile({ user }: UserProfileProps) {
  return (
    <div className={styles.profile}>
      <Avatar src={user.avatarUrl} alt={user.name} />
      <h2>{user.name}</h2>
    </div>
  );
}
```

### Props Interface Convention

Define props as an interface named `{ComponentName}Props`, co-located with the component:

```typescript
interface UserProfileProps {
  user: User;
  onEdit?: () => void;
  className?: string;
}

export function UserProfile({ user, onEdit, className }: UserProfileProps) { ... }
```

### Children Prop Typing

```typescript
// Explicit children
interface LayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
}

// Render prop
interface DataListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
}
```

---

## Component Organization

### File Structure per Component

```
src/components/UserProfile/
├── UserProfile.tsx          # Component implementation
├── UserProfile.test.tsx     # Tests
├── UserProfile.module.css   # Styles (if CSS Modules)
└── index.ts                 # Re-export
```

### Component Categories

| Category | Location | Purpose |
|---|---|---|
| UI primitives | `src/components/ui/` | Button, Input, Modal, Card — no business logic |
| Feature components | `src/features/{name}/components/` | Business-specific UI |
| Layout components | `src/components/layout/` | Page shells, sidebars, headers |
| Page components | `src/pages/` or `src/routes/` | Route entry points |

---

## Props Standards

### Destructure Props in Parameter List

```typescript
// CORRECT
export function Button({ variant, size, children, onClick }: ButtonProps) { ... }

// WRONG — do not use props.x pattern
export function Button(props: ButtonProps) {
  return <button onClick={props.onClick}>{props.children}</button>;
}
```

### Default Props via Destructuring Defaults

```typescript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  children: ReactNode;
  onClick?: () => void;
}

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  children,
  onClick,
}: ButtonProps) { ... }
```

### Spread Remaining Props for Wrapper Components

```typescript
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, error, ...inputProps }: InputProps) {
  return (
    <div>
      <label>{label}</label>
      <input {...inputProps} />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}
```

---

## Composition Patterns

### Prefer Composition Over Configuration

```typescript
// WRONG — giant config prop
<DataTable
  columns={columns}
  sortable
  filterable
  paginated
  selectable
  onSort={...}
  onFilter={...}
  onPageChange={...}
/>

// CORRECT — composable children
<DataTable data={data}>
  <DataTable.Header>
    <DataTable.Sort column="name" />
    <DataTable.Filter />
  </DataTable.Header>
  <DataTable.Body columns={columns} />
  <DataTable.Pagination />
</DataTable>
```

### Compound Components Pattern

```typescript
interface TabsContextValue {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs components must be used within <Tabs>');
  return ctx;
}

export function Tabs({ defaultTab, children }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      {children}
    </TabsContext.Provider>
  );
}

Tabs.Tab = function Tab({ id, children }: TabProps) {
  const { activeTab, setActiveTab } = useTabsContext();
  return (
    <button
      role="tab"
      aria-selected={activeTab === id}
      onClick={() => setActiveTab(id)}
    >
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ id, children }: PanelProps) {
  const { activeTab } = useTabsContext();
  if (activeTab !== id) return null;
  return <div role="tabpanel">{children}</div>;
};
```

### Render Props for Inversion of Control

```typescript
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => ReactNode;
  renderEmpty?: () => ReactNode;
}

export function List<T>({ items, renderItem, renderEmpty }: ListProps<T>) {
  if (items.length === 0) return renderEmpty?.() ?? null;
  return <ul>{items.map(renderItem)}</ul>;
}
```

---

## Conditional Rendering

### Prefer Early Return Over Nested Ternaries

```typescript
// CORRECT
export function UserStatus({ user }: { user: User | null }) {
  if (!user) return <LoginPrompt />;
  if (user.role === 'admin') return <AdminBadge />;
  return <UserBadge name={user.name} />;
}

// WRONG — deeply nested ternaries
export function UserStatus({ user }: { user: User | null }) {
  return user
    ? user.role === 'admin'
      ? <AdminBadge />
      : <UserBadge name={user.name} />
    : <LoginPrompt />;
}
```

### Guard Against Falsy Rendering Bugs

```typescript
// WRONG — renders "0" when count is 0
{count && <Badge count={count} />}

// CORRECT
{count > 0 && <Badge count={count} />}
```

---

## Event Handling

### Type Event Handlers Explicitly

```typescript
function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
  setValue(event.target.value);
}

function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();
  // ...
}
```

### Use `useCallback` for Handlers Passed to Child Components

```typescript
const handleDelete = useCallback((id: string) => {
  setItems(prev => prev.filter(item => item.id !== id));
}, []);

return <ItemList items={items} onDelete={handleDelete} />;
```

---

## Ref Handling

### Forward Refs for Reusable UI Components

```typescript
import { forwardRef } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ label, ...props }, ref) {
    return (
      <div>
        <label>{label}</label>
        <input ref={ref} {...props} />
      </div>
    );
  }
);
```

---

## Key Prop Rules

- Always use stable, unique identifiers for `key` — never array indices.
- If items have no natural ID, generate one at creation time (not render time).

```typescript
// CORRECT
{users.map(user => <UserCard key={user.id} user={user} />)}

// WRONG — index as key
{users.map((user, index) => <UserCard key={index} user={user} />)}
```

---

## Performance Boundaries

- `React.memo()` — wrap components that receive unchanged props in frequently re-rendering parents.
- `useMemo()` — expensive computations derived from props/state.
- `useCallback()` — handlers passed as props to memoized children.
- Do not pre-optimize — add memoization only after identifying a measurable performance issue.

```typescript
const MemoizedList = memo(function ItemList({ items, onSelect }: ItemListProps) {
  return (
    <ul>
      {items.map(item => (
        <li key={item.id} onClick={() => onSelect(item.id)}>
          {item.name}
        </li>
      ))}
    </ul>
  );
});
```
