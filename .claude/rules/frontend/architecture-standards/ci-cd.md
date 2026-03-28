# CI/CD & Code Quality — React / TypeScript

## Code Quality Tools

### ESLint Configuration

```javascript
// .eslintrc.cjs
module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/strict-type-checked',
    'plugin:@typescript-eslint/stylistic-type-checked',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended',
    'plugin:jsx-a11y/recommended',
    'plugin:import/recommended',
    'plugin:import/typescript',
    'prettier',
  ],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    project: ['./tsconfig.json'],
    ecmaFeatures: { jsx: true },
  },
  plugins: ['@typescript-eslint', 'react', 'jsx-a11y', 'import'],
  rules: {
    // TypeScript
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    '@typescript-eslint/no-non-null-assertion': 'error',

    // React
    'react/prop-types': 'off',
    'react/display-name': 'off',
    'react-hooks/rules-of-hooks': 'error',
    'react-hooks/exhaustive-deps': 'warn',

    // Import order
    'import/order': ['error', {
      groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'index', 'type'],
      'newlines-between': 'always',
      alphabetize: { order: 'asc' },
    }],
    'import/no-cycle': 'error',
    'import/no-duplicates': 'error',

    // Accessibility
    'jsx-a11y/anchor-is-valid': 'error',
    'jsx-a11y/click-events-have-key-events': 'error',
    'jsx-a11y/no-noninteractive-element-interactions': 'error',
  },
  settings: {
    react: { version: 'detect' },
    'import/resolver': {
      typescript: { project: './tsconfig.json' },
    },
  },
};
```

### Prettier Configuration

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "arrowParens": "always",
  "endOfLine": "lf",
  "bracketSpacing": true,
  "jsxSingleQuote": false
}
```

---

## Quality Gates

### Pre-Commit Checks

| Check | Command | Must Pass |
|---|---|---|
| Type checking | `tsc --noEmit` | Yes |
| Linting | `eslint src/` | Yes |
| Formatting | `prettier --check src/` | Yes |
| Unit tests (changed files) | `vitest related --run` | Yes |

### CI Pipeline Checks

| Stage | Command | Failure Action |
|---|---|---|
| Install | `npm ci` | Block |
| Type check | `npm run typecheck` | Block |
| Lint | `npm run lint` | Block |
| Format check | `npm run format:check` | Block |
| Unit tests | `npm run test:run` | Block |
| Coverage | `npm run test:coverage` | Block if below thresholds |
| Build | `npm run build` | Block |
| Bundle size | Check output size | Warn if over budget |
| Security audit | `npm audit --audit-level=high` | Block on high/critical |
| E2E tests | `npm run e2e` | Block |

---

## Build Configuration

### Vite Production Build

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': resolve(__dirname, './src') },
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          query: ['@tanstack/react-query'],
        },
      },
    },
  },
});
```

---

## Dependency Management

### Version Pinning Strategy

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "react-router-dom": "^7.0.0",
    "@tanstack/react-query": "^5.0.0",
    "zustand": "^5.0.0",
    "zod": "^3.0.0",
    "react-hook-form": "^7.0.0",
    "@hookform/resolvers": "^3.0.0",
    "clsx": "^2.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "@vitejs/plugin-react": "^4.0.0",
    "vitest": "^3.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/user-event": "^14.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "msw": "^2.0.0",
    "eslint": "^9.0.0",
    "prettier": "^3.0.0",
    "playwright": "^1.0.0"
  }
}
```

### Rules

- Use `^` (caret) for trusted libraries — allows minor/patch updates.
- Lock file (`package-lock.json`) is committed and reviewed in PRs.
- Run `npm audit` in CI — block on high/critical vulnerabilities.
- Update dependencies monthly — don't let drift accumulate.

---

## Environment Configuration

### Environment Files

```
.env                    # Local development (git-ignored)
.env.example            # Template with all required vars (committed)
.env.test               # Test overrides (committed, no secrets)
```

### Variable Naming

All client-exposed variables must use the `VITE_` prefix:

```bash
# .env.example
VITE_API_BASE_URL=http://localhost:3000/api
VITE_AUTH_DOMAIN=
VITE_ENABLE_ANALYTICS=false
```

### Type-Safe Environment Access

```typescript
// src/lib/env.ts
import { z } from 'zod';

const EnvSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
  VITE_AUTH_DOMAIN: z.string().min(1),
  VITE_ENABLE_ANALYTICS: z.enum(['true', 'false']).transform(v => v === 'true'),
});

export const env = EnvSchema.parse(import.meta.env);
```

---

## Git Workflow

### Branch Naming

| Type | Pattern | Example |
|---|---|---|
| Feature | `feature/<description>` | `feature/user-dashboard` |
| Bug fix | `fix/<description>` | `fix/login-redirect` |
| Refactor | `refactor/<description>` | `refactor/auth-flow` |
| Chore | `chore/<description>` | `chore/update-deps` |

### Commit Message Format

```
<type>(<scope>): <description>

[optional body]
```

Types: `feat`, `fix`, `refactor`, `test`, `chore`, `docs`, `style`, `perf`.

---

## Rules

1. **CI must pass before merge** — no exceptions, no manual overrides.
2. **All code is linted, formatted, and type-checked** — automated, not discretionary.
3. **Coverage thresholds are enforced** — branches, functions, lines, statements all >= 80%.
4. **Security audit runs on every build** — high/critical vulnerabilities block deployment.
5. **Bundle size is monitored** — regressions are flagged in CI.
6. **Environment variables are validated at startup** — missing vars fail fast.
