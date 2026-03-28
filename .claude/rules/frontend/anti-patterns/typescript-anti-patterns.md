# TypeScript Anti-Patterns — What to Avoid

## Type System Misuse

### 1. Using `any` to Bypass Type Checking

**Problem:** `any` silently disables all type checking on the value and everything it touches.

```typescript
// ANTI-PATTERN
function processData(data: any) {
  return data.users.map((u: any) => u.name.toUpperCase());
  // No compile-time error if users is undefined or name doesn't exist
}
```

**Fix:** Use `unknown` with runtime type narrowing.

```typescript
// CORRECT
function processData(data: unknown): string[] {
  const parsed = DataSchema.parse(data); // Zod validation
  return parsed.users.map(u => u.name.toUpperCase());
}
```

---

### 2. Type Assertions (`as`) Instead of Narrowing

**Problem:** `as` tells the compiler "trust me" — it doesn't validate anything at runtime.

```typescript
// ANTI-PATTERN
const user = apiResponse as User; // Might not be a User at all
const input = event.target as HTMLInputElement; // Might be a different element
```

**Fix:** Use type guards or runtime validation.

```typescript
// CORRECT
const user = UserSchema.parse(apiResponse);

if (event.target instanceof HTMLInputElement) {
  const value = event.target.value;
}
```

---

### 3. Non-Null Assertion (`!`) in Production Code

**Problem:** `!` tells TypeScript a value is not null/undefined without checking.

```typescript
// ANTI-PATTERN
const name = user!.name;
const element = document.getElementById('root')!;
```

**Fix:** Handle the null case explicitly.

```typescript
// CORRECT
const name = user?.name ?? 'Unknown';

const element = document.getElementById('root');
if (!element) throw new Error('Root element not found');
```

---

### 4. Overusing Enums

**Problem:** TypeScript enums add runtime code, have quirky behavior with reverse mapping, and
create nominal types that don't interop cleanly with plain strings.

```typescript
// ANTI-PATTERN for simple value sets
enum Color {
  Red = 'red',
  Blue = 'blue',
  Green = 'green',
}
// Requires importing the enum everywhere, can't use string literals
```

**Fix:** Use string union types for simple cases.

```typescript
// CORRECT
type Color = 'red' | 'blue' | 'green';

// Use enum only when you need:
// - Reverse mapping (numeric enums)
// - Iteration over all members
// - Namespace for related constants
```

---

### 5. Interface `I` Prefix

**Problem:** Hungarian notation is a legacy Java/C# convention that adds noise without value.

```typescript
// ANTI-PATTERN
interface IUser { ... }
interface IUserService { ... }
```

**Fix:** Use plain names.

```typescript
// CORRECT
interface User { ... }
interface UserService { ... }
```

---

### 6. Overly Complex Generic Types

**Problem:** Deeply nested generics that are impossible to read and debug.

```typescript
// ANTI-PATTERN
type DeepPartialRecursive<T> = T extends object
  ? { [K in keyof T]?: T[K] extends Array<infer U>
      ? Array<DeepPartialRecursive<U>>
      : T[K] extends ReadonlyArray<infer U>
        ? ReadonlyArray<DeepPartialRecursive<U>>
        : DeepPartialRecursive<T[K]>
    }
  : T;
```

**Fix:** Use simpler types or well-known utility types. If a complex type is truly needed,
give it a clear name and document it.

---

### 7. Ignoring `strictNullChecks` Implications

**Problem:** Writing code that assumes values are always defined.

```typescript
// ANTI-PATTERN — assumes find always returns a result
const user = users.find(u => u.id === id);
console.log(user.name); // Error if user is undefined
```

**Fix:** Handle the `undefined` case.

```typescript
// CORRECT
const user = users.find(u => u.id === id);
if (!user) throw new NotFoundError(`User ${id} not found`);
console.log(user.name);
```

---

## Import and Module Anti-Patterns

### 8. Circular Imports

**Problem:** Module A imports Module B, which imports Module A. Causes undefined values at runtime.

**Fix:**
- Use the `import/no-cycle` ESLint rule to catch these at lint time.
- Extract shared types into a third module that both can import.

---

### 9. Barrel Export Everything

**Problem:** Re-exporting internal implementation details from `index.ts`.

```typescript
// ANTI-PATTERN — exposes internal helpers
// features/users/index.ts
export * from './components/UserList';
export * from './components/UserListItem';     // internal
export * from './hooks/useUserFilters';         // internal
export * from './utils/normalizeUserData';      // internal
```

**Fix:** Only export the public API.

```typescript
// CORRECT
export { UserList } from './components/UserList';
export { useUsers } from './hooks/useUsers';
export type { User, UserRole } from './types';
```

---

### 10. Relative Imports Across Feature Boundaries

**Problem:** `../../features/users/hooks/useUsers` creates tight coupling and breaks when files move.

**Fix:** Use path aliases and barrel exports.

```typescript
// CORRECT
import { useUsers } from '@/features/users';
```

---

## Function Anti-Patterns

### 11. Optional Parameters Before Required Ones

```typescript
// ANTI-PATTERN
function createUser(role?: UserRole, name: string, email: string) { ... }
```

**Fix:** Required params first, optional params last. Or use an options object.

```typescript
// CORRECT
function createUser(name: string, email: string, role?: UserRole) { ... }

// Or for many optional params
function createUser(input: { name: string; email: string; role?: UserRole }) { ... }
```

---

### 12. Boolean Trap — Unclear Boolean Parameters

**Problem:** Boolean arguments whose meaning is unclear at the call site.

```typescript
// ANTI-PATTERN — what does `true` mean here?
fetchUsers(true, false);
```

**Fix:** Use named options or descriptive parameter names.

```typescript
// CORRECT
fetchUsers({ includeInactive: true, sortAscending: false });
```

---

### 13. Returning `any` from Functions

**Problem:** `any` propagates — once a function returns `any`, everything downstream loses type safety.

```typescript
// ANTI-PATTERN
function parseConfig(raw: string) {
  return JSON.parse(raw); // Returns any
}
```

**Fix:** Always type the return explicitly or validate.

```typescript
// CORRECT
function parseConfig(raw: string): AppConfig {
  return AppConfigSchema.parse(JSON.parse(raw));
}
```

---

## Error Handling Anti-Patterns

### 14. Catching Errors and Swallowing Them

```typescript
// ANTI-PATTERN
try {
  await submitForm(data);
} catch {
  // Silently ignored
}
```

**Fix:** Always handle or propagate errors.

```typescript
// CORRECT
try {
  await submitForm(data);
} catch (error) {
  logger.error('Form submission failed', { error });
  setError(error instanceof Error ? error : new Error('Submission failed'));
}
```

### 15. Throwing Strings Instead of Errors

```typescript
// ANTI-PATTERN
throw 'Something went wrong';
```

**Fix:** Always throw `Error` instances — they include stack traces.

```typescript
// CORRECT
throw new Error('Something went wrong');
throw new ApiError(500, 'SERVER_ERROR', 'Something went wrong');
```
