# Routing & Navigation — React / TypeScript

## Router: React Router v7

### Route Definition

Centralize all route definitions in a single file:

```typescript
// src/app/router.tsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from '@/components/layout/RootLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RootError />,
    children: [
      // Public routes
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', lazy: () => import('@/pages/Login') },
          { path: '/register', lazy: () => import('@/pages/Register') },
        ],
      },
      // Protected routes
      {
        element: <ProtectedLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', lazy: () => import('@/pages/Dashboard') },
          { path: '/users', lazy: () => import('@/pages/Users') },
          { path: '/users/:userId', lazy: () => import('@/pages/UserDetail') },
          { path: '/settings', lazy: () => import('@/pages/Settings') },
        ],
      },
      // Catch-all
      { path: '*', lazy: () => import('@/pages/NotFound') },
    ],
  },
]);
```

### Route Constants

```typescript
// src/lib/routes.ts
export const ROUTES = {
  login: '/login',
  register: '/register',
  dashboard: '/dashboard',
  users: '/users',
  userDetail: (id: string) => `/users/${id}` as const,
  settings: '/settings',
} as const;
```

---

## Lazy Loading Routes

All page components must be lazy-loaded using React Router's `lazy` option
or `React.lazy`:

```typescript
// Using React Router lazy (preferred — handles loader/action too)
{ path: '/dashboard', lazy: () => import('@/pages/Dashboard') }

// Page module exports Component (and optionally loader)
// src/pages/Dashboard.tsx
export function Component() {
  return <DashboardPage />;
}

Component.displayName = 'Dashboard';

export function loader() {
  return queryClient.ensureQueryData(dashboardQuery);
}
```

---

## Route Protection

### Auth Guard Layout

```typescript
// src/components/layout/ProtectedLayout.tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

export function ProtectedLayout() {
  const user = useAuthStore(state => state.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
```

### Role-Based Route Protection

```typescript
interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const user = useAuthStore(state => state.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}

// Usage in route config
{
  path: '/admin',
  element: (
    <RoleGuard allowedRoles={['admin']}>
      <AdminPage />
    </RoleGuard>
  ),
}
```

---

## Navigation Patterns

### Programmatic Navigation

```typescript
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/lib/routes';

function CreateUserForm() {
  const navigate = useNavigate();

  async function handleSubmit(data: CreateUserInput) {
    const user = await createUser(data);
    navigate(ROUTES.userDetail(user.id));
  }
}
```

### Breadcrumbs

```typescript
import { useMatches } from 'react-router-dom';

interface RouteHandle {
  breadcrumb: string | ((data: unknown) => string);
}

export function Breadcrumbs() {
  const matches = useMatches();

  const crumbs = matches
    .filter(match => (match.handle as RouteHandle)?.breadcrumb)
    .map(match => ({
      path: match.pathname,
      label: typeof match.handle.breadcrumb === 'function'
        ? match.handle.breadcrumb(match.data)
        : match.handle.breadcrumb,
    }));

  return (
    <nav aria-label="Breadcrumb">
      <ol>
        {crumbs.map((crumb, index) => (
          <li key={crumb.path}>
            {index < crumbs.length - 1 ? (
              <Link to={crumb.path}>{crumb.label}</Link>
            ) : (
              <span aria-current="page">{crumb.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
```

---

## URL State Management

### Search Params for Filterable Views

```typescript
import { useSearchParams } from 'react-router-dom';

export function useListFilters() {
  const [params, setParams] = useSearchParams();

  return {
    filters: {
      page: Number(params.get('page')) || 1,
      search: params.get('q') ?? '',
      sortBy: params.get('sort') ?? 'name',
    },
    setFilter: (key: string, value: string | number | null) => {
      setParams(prev => {
        const next = new URLSearchParams(prev);
        if (value == null || value === '') next.delete(key);
        else next.set(key, String(value));
        next.set('page', '1'); // Reset page on filter change
        return next;
      });
    },
  };
}
```

---

## Error Boundaries for Routes

```typescript
// Route-level error boundary
export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) return <NotFoundPage />;
    if (error.status === 403) return <ForbiddenPage />;
  }

  return <GenericErrorPage />;
}

// Attach to route config
{
  path: '/users/:userId',
  lazy: () => import('@/pages/UserDetail'),
  errorElement: <RouteError />,
}
```

---

## Loading States

### Route-Level Suspense

```typescript
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';

export function RootLayout() {
  return (
    <>
      <Header />
      <Suspense fallback={<PageSkeleton />}>
        <Outlet />
      </Suspense>
    </>
  );
}
```

---

## Rules

1. **All route paths are defined in one place** (`router.tsx` and `routes.ts`).
2. **All page components are lazy-loaded** — no eager imports of page components.
3. **Route constants are used for navigation** — no hardcoded path strings in components.
4. **Auth checks happen at the layout level** — individual pages do not check auth.
5. **URL search params store user-visible filters** — no ephemeral UI state in the URL.
6. **Every route has an error boundary** — unhandled errors never crash the entire app.
