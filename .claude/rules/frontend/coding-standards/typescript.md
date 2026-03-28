# TypeScript Language Standards — React Frontend

## Compiler Configuration

### tsconfig.json Baseline

```jsonc
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true,
    "forceConsistentCasingInFileNames": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "verbatimModuleSyntax": true,
    "resolveJsonModule": true,
    "allowImportingTsExtensions": false,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

### Strict Mode Requirements

- `strict: true` is mandatory — never disable individual strict flags.
- `noUncheckedIndexedAccess: true` prevents silent `undefined` from array/object indexing.
- `exactOptionalPropertyTypes: true` distinguishes between `undefined` and missing.

---

## Type System Standards

### Prefer `interface` for Object Shapes, `type` for Unions and Intersections

```typescript
// Object shapes — use interface
interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

// Unions, intersections, mapped types — use type
type UserRole = 'admin' | 'editor' | 'viewer';
type WithTimestamps<T> = T & { createdAt: Date; updatedAt: Date };
```

### Avoid `any` — Use `unknown` for Truly Unknown Types

```typescript
// WRONG
function parseResponse(data: any): User { ... }

// CORRECT
function parseResponse(data: unknown): User {
  if (!isUser(data)) throw new TypeError('Invalid user data');
  return data;
}
```

### Use Branded Types for Domain Identifiers

```typescript
type UserId = string & { readonly __brand: 'UserId' };
type OrderId = string & { readonly __brand: 'OrderId' };

function createUserId(raw: string): UserId {
  return raw as UserId;
}
```

### Discriminated Unions for State Variants

```typescript
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };
```

### Const Assertions for Literal Types

```typescript
const ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  settings: '/settings',
} as const;

type Route = (typeof ROUTES)[keyof typeof ROUTES];
```

---

## Naming Conventions

| Construct | Convention | Example |
|---|---|---|
| Interfaces | PascalCase, no `I` prefix | `User`, `OrderItem` |
| Type aliases | PascalCase | `UserRole`, `AsyncState` |
| Enums | PascalCase (members PascalCase) | `enum Status { Active, Inactive }` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| Functions | camelCase | `fetchUserById` |
| Variables | camelCase | `currentUser` |
| React components | PascalCase | `UserProfile` |
| Custom hooks | camelCase with `use` prefix | `useAuth`, `useDebounce` |
| File names (components) | PascalCase.tsx | `UserProfile.tsx` |
| File names (utilities) | camelCase.ts | `formatDate.ts` |
| File names (hooks) | camelCase.ts with `use` prefix | `useAuth.ts` |
| File names (types) | camelCase.ts or types.ts | `user.types.ts` |
| Test files | `*.test.ts` or `*.test.tsx` | `UserProfile.test.tsx` |

---

## Import Standards

### Import Order (enforced by ESLint)

1. React and framework imports
2. Third-party library imports
3. Internal alias imports (`@/...`)
4. Relative imports
5. Type-only imports (at end of each group)

```typescript
import { useState, useCallback } from 'react';

import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

import { formatDate } from './utils';

import type { User } from '@/types/user';
```

### Type-Only Imports

Always use `import type` for type-only imports to ensure they are erased at compile time:

```typescript
import type { ReactNode } from 'react';
import type { User, UserRole } from '@/types/user';
```

---

## Function Standards

### Prefer Arrow Functions for Non-Exported Utilities

```typescript
const calculateTotal = (items: OrderItem[]): number =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0);
```

### Named Function Declarations for Exported Functions

```typescript
export function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
}
```

### Explicit Return Types on Exported Functions

```typescript
// Exported — explicit return type required
export function getUser(id: UserId): Promise<User> { ... }

// Internal — inferred return type is acceptable
const normalize = (value: string) => value.trim().toLowerCase();
```

### Use `readonly` for Function Parameters That Should Not Mutate

```typescript
function processItems(items: readonly OrderItem[]): Summary {
  // items.push() would be a compile error
  return items.reduce(...);
}
```

---

## Null Handling

### Prefer `undefined` Over `null` in Application Code

Use `null` only when interacting with APIs or DOM that require it. Internally,
use `undefined` and optional properties.

```typescript
// Prefer
interface SearchState {
  query: string;
  results?: SearchResult[];
}

// Only when API requires null
interface ApiResponse {
  data: User | null;
}
```

### Non-Null Assertion (`!`) — Banned in Production Code

Use a runtime check or optional chaining instead:

```typescript
// WRONG
const name = user!.name;

// CORRECT
const name = user?.name ?? 'Unknown';
```

---

## Enums and Constants

### Prefer String Unions Over Enums for Simple Cases

```typescript
// Prefer for simple value sets
type Status = 'active' | 'inactive' | 'pending';

// Use enum only when you need reverse mapping or iteration
enum HttpStatus {
  Ok = 200,
  NotFound = 404,
  ServerError = 500,
}
```

### Use `as const` Objects for Rich Constant Collections

```typescript
export const ERROR_CODES = {
  NETWORK: 'ERR_NETWORK',
  AUTH: 'ERR_AUTH',
  VALIDATION: 'ERR_VALIDATION',
  NOT_FOUND: 'ERR_NOT_FOUND',
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
```

---

## Utility Types — Standard Patterns

| Pattern | Usage |
|---|---|
| `Partial<T>` | Form state before validation |
| `Required<T>` | After validation |
| `Pick<T, K>` | Select specific fields for a view |
| `Omit<T, K>` | Remove fields (e.g., `Omit<User, 'password'>`) |
| `Record<K, V>` | Dictionary/map structures |
| `Extract<T, U>` | Narrow union types |
| `Exclude<T, U>` | Remove members from union |
| `NonNullable<T>` | Strip null/undefined |
| `ReturnType<F>` | Derive return type from function |
| `Parameters<F>` | Derive parameter tuple from function |

---

## Zod Schema Validation (Runtime Type Safety)

Use Zod for all external data boundaries (API responses, URL params, form input):

```typescript
import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  email: z.string().email(),
  role: z.enum(['admin', 'editor', 'viewer']),
  createdAt: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;

// Usage at API boundary
const user = UserSchema.parse(apiResponse.data);
```

---

## Module Boundary Rules

- **Public API via barrel exports:** Each feature folder exposes an `index.ts` that
  re-exports only the public interface. Internal modules are not imported from outside.
- **No circular imports:** Enforce via ESLint `import/no-cycle`.
- **Shared types in `src/types/`:** Cross-feature types live in a dedicated types directory.
- **No relative imports crossing feature boundaries:** Use `@/` alias for cross-feature imports.
