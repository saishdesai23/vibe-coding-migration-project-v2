# Error Handling & Observability — React / TypeScript

## Error Boundary Strategy

### Global Error Boundary

Every application must have a top-level error boundary that catches unhandled rendering errors:

```typescript
// src/components/ErrorBoundary.tsx
import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError({ error, componentStack: info.componentStack });
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <DefaultErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

### Feature-Level Error Boundaries

Wrap independent feature areas so one failure does not take down the entire page:

```typescript
<ErrorBoundary fallback={<SidebarErrorFallback />}>
  <Sidebar />
</ErrorBoundary>

<ErrorBoundary fallback={<MainContentErrorFallback />}>
  <MainContent />
</ErrorBoundary>
```

---

## Async Error Handling

### TanStack Query Error Handling

```typescript
export function useUsers() {
  return useQuery({
    queryKey: userKeys.all,
    queryFn: async () => {
      const response = await api.users.list();
      return UserListSchema.parse(response); // Zod validation
    },
    // Global error handler via QueryClient's onError
  });
}

// In component
function UserList() {
  const { data, error, isLoading } = useUsers();

  if (isLoading) return <Skeleton />;
  if (error) return <ErrorMessage error={error} />;
  return <List items={data} />;
}
```

### API Client Error Classification

```typescript
// src/lib/api/errors.ts

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isAuthError(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidationError(): boolean {
    return this.status === 422;
  }

  get isServerError(): boolean {
    return this.status >= 500;
  }
}
```

### API Client with Error Wrapping

```typescript
// src/lib/api/client.ts

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      body.code ?? 'UNKNOWN',
      body.message ?? response.statusText,
      body.details,
    );
  }

  return response.json() as Promise<T>;
}
```

---

## User-Facing Error Display

### Error Message Component

```typescript
interface ErrorMessageProps {
  error: Error;
  retry?: () => void;
}

export function ErrorMessage({ error, retry }: ErrorMessageProps) {
  const message = getUserFriendlyMessage(error);

  return (
    <div role="alert" className={styles.error}>
      <p>{message}</p>
      {retry && (
        <button onClick={retry} type="button">
          Try again
        </button>
      )}
    </div>
  );
}

function getUserFriendlyMessage(error: Error): string {
  if (error instanceof ApiError) {
    if (error.isAuthError) return 'Your session has expired. Please sign in again.';
    if (error.isForbidden) return 'You do not have permission to perform this action.';
    if (error.isNotFound) return 'The requested resource was not found.';
    if (error.isServerError) return 'Something went wrong on our end. Please try again later.';
    if (error.isValidationError) return error.message;
  }
  return 'An unexpected error occurred.';
}
```

### Rules

- Never expose raw error messages, stack traces, or internal codes to the user.
- Always provide a retry action when the error is recoverable (network, server).
- Use `role="alert"` on error containers for screen reader announcement.

---

## Form Validation Errors

```typescript
// Validation errors are handled by React Hook Form + Zod
// Display inline, adjacent to the field

<div>
  <label htmlFor="email">Email</label>
  <input
    id="email"
    aria-invalid={!!errors.email}
    aria-describedby={errors.email ? 'email-error' : undefined}
    {...register('email')}
  />
  {errors.email && (
    <span id="email-error" role="alert" className={styles.fieldError}>
      {errors.email.message}
    </span>
  )}
</div>
```

---

## Logging and Observability

### Structured Logging

```typescript
// src/lib/logger.ts

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: string;
}

function log(level: LogLevel, message: string, context?: Record<string, unknown>) {
  const entry: LogEntry = {
    level,
    message,
    context,
    timestamp: new Date().toISOString(),
  };

  if (import.meta.env.DEV) {
    console[level](entry.message, entry.context);
  }

  // Production: send to telemetry service
  if (import.meta.env.PROD && (level === 'warn' || level === 'error')) {
    sendToTelemetry(entry);
  }
}

export const logger = {
  debug: (msg: string, ctx?: Record<string, unknown>) => log('debug', msg, ctx),
  info: (msg: string, ctx?: Record<string, unknown>) => log('info', msg, ctx),
  warn: (msg: string, ctx?: Record<string, unknown>) => log('warn', msg, ctx),
  error: (msg: string, ctx?: Record<string, unknown>) => log('error', msg, ctx),
};
```

### Error Reporting

```typescript
// src/lib/errorReporting.ts

interface ErrorReport {
  error: Error;
  componentStack?: string | null;
  context?: Record<string, unknown>;
}

export function reportError(report: ErrorReport) {
  logger.error(report.error.message, {
    name: report.error.name,
    stack: report.error.stack,
    componentStack: report.componentStack,
    ...report.context,
  });
}
```

---

## Retry and Resilience Patterns

### Exponential Backoff for Network Requests

```typescript
async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelayMs: number = 1000,
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      if (attempt === maxRetries) break;
      if (error instanceof ApiError && error.status < 500) throw error; // Don't retry client errors

      const delay = baseDelayMs * Math.pow(2, attempt);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError!;
}
```

### TanStack Query Retry Configuration

```typescript
useQuery({
  queryKey: ['critical-data'],
  queryFn: fetchCriticalData,
  retry: (failureCount, error) => {
    if (error instanceof ApiError && error.status < 500) return false;
    return failureCount < 3;
  },
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
});
```
