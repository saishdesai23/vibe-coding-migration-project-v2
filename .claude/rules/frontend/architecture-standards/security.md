# Security Standards — React / TypeScript

## Authentication

### Token Storage

| Storage | Use Case | Recommendation |
|---|---|---|
| `httpOnly` cookie | Auth tokens | Preferred — not accessible to JavaScript |
| In-memory (Zustand) | Short-lived session state | Acceptable for SPAs with refresh token flow |
| `localStorage` | Never for auth tokens | Forbidden — vulnerable to XSS |
| `sessionStorage` | Never for auth tokens | Forbidden — vulnerable to XSS |

### Auth Flow Pattern

```typescript
// src/lib/auth/authFlow.ts

export async function loginFlow(credentials: LoginCredentials): Promise<User> {
  // 1. POST credentials to auth endpoint
  const { user, accessToken, refreshToken } = await api.post('/auth/login', credentials);

  // 2. Store access token in memory (Zustand)
  useAuthStore.getState().setToken(accessToken);

  // 3. Refresh token handled via httpOnly cookie (set by server)
  // 4. Return user data
  return user;
}

export async function refreshFlow(): Promise<string> {
  // Refresh token is sent automatically via httpOnly cookie
  const { accessToken } = await api.post('/auth/refresh');
  useAuthStore.getState().setToken(accessToken);
  return accessToken;
}
```

### Auto-Refresh with Request Interceptor

```typescript
let refreshPromise: Promise<string> | null = null;

async function requestWithAuth<T>(endpoint: string, options: RequestOptions): Promise<T> {
  try {
    return await request<T>(endpoint, options);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      // Deduplicate concurrent refresh attempts
      if (!refreshPromise) {
        refreshPromise = refreshFlow().finally(() => { refreshPromise = null; });
      }
      await refreshPromise;
      return request<T>(endpoint, options); // Retry with new token
    }
    throw error;
  }
}
```

---

## XSS Prevention

### React's Built-in Protections

React escapes all string content rendered in JSX by default. These are safe:

```typescript
// Safe — React escapes the value
<p>{user.name}</p>
<input value={user.query} />
```

### Dangerous Patterns — Avoid

```typescript
// FORBIDDEN — injects raw HTML
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// Only acceptable after sanitization with DOMPurify
import DOMPurify from 'dompurify';
const sanitized = DOMPurify.sanitize(userContent);
<div dangerouslySetInnerHTML={{ __html: sanitized }} />
```

### URL Handling

```typescript
// WRONG — allows javascript: protocol
<a href={userUrl}>Link</a>

// CORRECT — validate protocol
function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url, window.location.origin);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

{isSafeUrl(userUrl) && <a href={userUrl}>Link</a>}
```

---

## CSRF Protection

- For cookie-based auth: require a CSRF token on all state-changing requests.
- For Bearer token auth: CSRF is not applicable (token is not auto-sent).

```typescript
// If using cookies, include CSRF token
const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

headers: {
  'X-CSRF-Token': csrfToken,
}
```

---

## Content Security Policy (CSP)

Configure via HTTP headers (server-side) or `<meta>` tag:

```html
<meta
  http-equiv="Content-Security-Policy"
  content="
    default-src 'self';
    script-src 'self';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    connect-src 'self' https://api.example.com;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
  "
/>
```

---

## Input Validation

### Validate at Every Boundary

| Boundary | Tool | What to Validate |
|---|---|---|
| Form input | React Hook Form + Zod | Field format, length, required |
| URL params | Zod schema | Expected types, ranges |
| API response | Zod schema | Shape, types (never trust server blindly) |
| User content display | DOMPurify (if HTML) | Sanitize before rendering |

### Zod Schema at API Boundary

```typescript
const UserResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['admin', 'editor', 'viewer']),
});

// Parse (throws) or safeParse (returns result)
const user = UserResponseSchema.parse(responseData);
```

---

## Secrets Management

### Rules

1. **Never hardcode secrets** in source code — no API keys, tokens, or passwords in `.ts` files.
2. **Use `.env.example`** to document required environment variables (without values).
3. **Never commit `.env`** — it is in `.gitignore`.
4. **Only `VITE_` prefixed env vars** are exposed to the client in Vite.
5. **Sensitive operations happen server-side** — the client never holds secret keys.

```typescript
// .env.example
VITE_API_BASE_URL=http://localhost:3000/api
VITE_AUTH_DOMAIN=

// Access in code
const apiUrl = import.meta.env.VITE_API_BASE_URL;
```

---

## Dependency Security

- Run `npm audit` on every CI build — fail on high/critical vulnerabilities.
- Pin major versions in `package.json` — use `^` for minor/patch updates only.
- Review `package-lock.json` diffs in PRs for unexpected dependency changes.
- Prefer well-maintained packages with active security response.

---

## Role-Based Access Control (RBAC)

### Permission Check Utility

```typescript
// src/lib/auth/permissions.ts
type Permission = 'users:read' | 'users:write' | 'users:delete' | 'admin:access';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: ['users:read', 'users:write', 'users:delete', 'admin:access'],
  editor: ['users:read', 'users:write'],
  viewer: ['users:read'],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
```

### UI Permission Gate

```typescript
interface CanProps {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}

export function Can({ permission, children, fallback = null }: CanProps) {
  const role = useAuthStore(state => state.user?.role);
  if (!role || !hasPermission(role, permission)) return <>{fallback}</>;
  return <>{children}</>;
}

// Usage
<Can permission="users:delete">
  <DeleteButton onClick={handleDelete} />
</Can>
```

### Rules

- RBAC is enforced **server-side** — client-side checks are for UX only.
- The client hides UI elements the user cannot use but never trusts that hiding alone prevents access.
- Permission definitions are centralized, not scattered across components.

---

## Security Checklist for Generated Code

- [ ] No secrets in source code or environment variables exposed to client
- [ ] All user input validated (forms, URL params)
- [ ] No `dangerouslySetInnerHTML` without DOMPurify
- [ ] No `eval()`, `new Function()`, or `innerHTML` assignment
- [ ] Auth tokens stored in httpOnly cookies or in-memory only
- [ ] All API responses validated with Zod
- [ ] CSP headers configured
- [ ] `npm audit` passes with no high/critical vulnerabilities
- [ ] Role-based UI gating with server-side enforcement
- [ ] URLs validated before rendering as `href`
