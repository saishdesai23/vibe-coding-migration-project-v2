# Project Structure — React / TypeScript

## Top-Level Layout

```
<AppName>_React/
├── public/                     # Static assets served as-is
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── app/                    # App shell: providers, router, global layout
│   │   ├── App.tsx             # Root component (providers + router)
│   │   ├── providers.tsx       # Combined context providers
│   │   └── router.tsx          # Route definitions
│   ├── components/             # Shared, reusable components
│   │   ├── ui/                 # Design system primitives (Button, Input, Modal, etc.)
│   │   ├── layout/             # Layout shells (Header, Sidebar, PageContainer)
│   │   └── feedback/           # Toast, Alert, Spinner, ErrorBoundary
│   ├── features/               # Feature modules (domain-specific)
│   │   └── <feature>/
│   │       ├── components/     # Feature-specific components
│   │       ├── hooks/          # Feature-specific hooks
│   │       ├── services/       # API calls for this feature
│   │       ├── stores/         # Zustand stores (if needed)
│   │       ├── types.ts        # Feature types
│   │       ├── utils.ts        # Feature utilities
│   │       └── index.ts        # Public API barrel export
│   ├── hooks/                  # Shared custom hooks
│   ├── lib/                    # Framework-agnostic utilities
│   │   ├── api/                # HTTP client, error classes, interceptors
│   │   ├── auth/               # Auth utilities, token management
│   │   ├── logger.ts           # Structured logging
│   │   └── queryClient.ts      # TanStack Query configuration
│   ├── pages/                  # Route entry-point components (one per route)
│   ├── stores/                 # Global Zustand stores
│   ├── styles/                 # Global styles
│   │   ├── global.css          # Reset, font imports, custom properties
│   │   └── tokens.css          # Design token definitions
│   ├── test/                   # Test infrastructure
│   │   ├── setup.ts            # Vitest setup (MSW, cleanup)
│   │   ├── utils.tsx           # Render helpers with providers
│   │   └── mocks/              # MSW handlers and data factories
│   │       ├── handlers.ts
│   │       └── server.ts
│   ├── types/                  # Shared TypeScript types
│   │   ├── api.ts              # API response types
│   │   └── common.ts           # Cross-cutting types
│   ├── main.tsx                # Entry point
│   └── vite-env.d.ts           # Vite type declarations
├── e2e/                        # Playwright E2E tests
│   ├── fixtures/
│   └── *.spec.ts
├── .env.example                # Environment variable template
├── .eslintrc.cjs               # ESLint configuration
├── .prettierrc                 # Prettier configuration
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite build configuration
└── vitest.config.ts            # Vitest test configuration
```

---

## Module Organization Rules

### Feature-First Organization

Group by **domain feature**, not by technical layer:

```
# CORRECT — feature-first
src/features/users/
  components/UserList.tsx
  hooks/useUsers.ts
  services/userApi.ts

# WRONG — layer-first
src/components/UserList.tsx
src/hooks/useUsers.ts
src/services/userApi.ts
```

### When to Create a Feature Module

Create a new `features/<name>/` when:
- The functionality represents a distinct business domain (users, orders, settings).
- It has its own set of API endpoints.
- It has its own route(s).

### Shared vs Feature-Specific

| Location | Criteria |
|---|---|
| `src/components/ui/` | Used by 3+ features or is a design system primitive |
| `src/features/<name>/components/` | Used only within this feature |
| `src/hooks/` | Used by 2+ features |
| `src/features/<name>/hooks/` | Used only within this feature |
| `src/types/` | Referenced across feature boundaries |
| `src/features/<name>/types.ts` | Internal to this feature |

---

## Barrel Exports

Each feature and shared module exposes a public API via `index.ts`:

```typescript
// src/features/users/index.ts
export { UserList } from './components/UserList';
export { UserProfile } from './components/UserProfile';
export { useUsers, useUser } from './hooks/useUsers';
export type { User, UserRole } from './types';
```

### Import Rules

- **Cross-feature imports:** Always go through the barrel export (`@/features/users`).
- **Intra-feature imports:** Use relative paths (`./components/UserList`).
- **Never import internal files across features:** `@/features/users/hooks/useUsers` is private.

---

## File Naming Conventions

| Type | Convention | Example |
|---|---|---|
| React components | PascalCase.tsx | `UserProfile.tsx` |
| Hooks | camelCase.ts with `use` prefix | `useAuth.ts` |
| Utilities | camelCase.ts | `formatDate.ts` |
| Types | camelCase.ts or `types.ts` | `user.types.ts` |
| Styles | PascalCase.module.css | `UserProfile.module.css` |
| Tests | source name + `.test.tsx` | `UserProfile.test.tsx` |
| Constants | camelCase.ts or UPPER_SNAKE constant name | `config.ts` |
| Barrel exports | `index.ts` | `index.ts` |

---

## Path Aliases

Configure `@/` to point to `src/` in both `tsconfig.json` and `vite.config.ts`:

```typescript
// vite.config.ts
resolve: {
  alias: {
    '@': resolve(__dirname, './src'),
  },
}
```

All cross-feature imports use `@/` alias:

```typescript
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/features/auth';
import type { User } from '@/types/api';
```

---

## Configuration Files

| File | Purpose |
|---|---|
| `package.json` | Dependencies, scripts, engine constraints |
| `tsconfig.json` | TypeScript compiler options |
| `vite.config.ts` | Build tool, aliases, plugins |
| `vitest.config.ts` | Test runner configuration |
| `.eslintrc.cjs` | Linting rules |
| `.prettierrc` | Code formatting |
| `.env.example` | Required environment variables (no secrets) |
| `.gitignore` | Files excluded from version control |

---

## package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "lint": "eslint src/",
    "lint:fix": "eslint src/ --fix",
    "format": "prettier --write 'src/**/*.{ts,tsx,css}'",
    "format:check": "prettier --check 'src/**/*.{ts,tsx,css}'",
    "typecheck": "tsc --noEmit",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui"
  }
}
```
