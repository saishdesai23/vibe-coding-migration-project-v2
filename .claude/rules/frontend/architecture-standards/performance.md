# Performance Standards — React / TypeScript

## Bundle Optimization

### Code Splitting Strategy

| Technique | When | How |
|---|---|---|
| Route-based splitting | Every page | `React.lazy()` or React Router `lazy` |
| Feature-based splitting | Large feature modules | Dynamic `import()` for heavy features |
| Component-level splitting | Heavy components (charts, editors) | `React.lazy()` with Suspense |
| Library splitting | Large third-party libs | Vite `manualChunks` configuration |

### Vite Chunk Configuration

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          query: ['@tanstack/react-query'],
        },
      },
    },
    chunkSizeWarningLimit: 500, // KB
  },
});
```

### Tree Shaking

- Import only what you need — `import { Button } from '@/components/ui'` not `import * as UI`.
- Verify libraries support ESM tree shaking (check `"module"` or `"exports"` in their package.json).
- Never use `require()` — only ES module imports.

---

## Rendering Performance

### React.memo for Expensive Components

```typescript
const ExpensiveList = memo(function ExpensiveList({ items }: { items: Item[] }) {
  return (
    <ul>
      {items.map(item => (
        <ExpensiveListItem key={item.id} item={item} />
      ))}
    </ul>
  );
});
```

### useMemo for Expensive Computations

```typescript
const filteredAndSorted = useMemo(() => {
  return items
    .filter(item => item.name.includes(searchTerm))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}, [items, searchTerm]);
```

### Virtualization for Long Lists

Use `@tanstack/react-virtual` for lists with 100+ items:

```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

function VirtualList({ items }: { items: Item[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
    overscan: 5,
  });

  return (
    <div ref={parentRef} style={{ height: '400px', overflow: 'auto' }}>
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map(virtualRow => (
          <div
            key={virtualRow.key}
            style={{
              position: 'absolute',
              top: 0,
              transform: `translateY(${virtualRow.start}px)`,
              width: '100%',
            }}
          >
            <ListItem item={items[virtualRow.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Image Optimization

### Lazy Loading

```typescript
<img src={url} alt={alt} loading="lazy" decoding="async" />
```

### Responsive Images

```typescript
<img
  src={src}
  srcSet={`${src}?w=400 400w, ${src}?w=800 800w, ${src}?w=1200 1200w`}
  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
  alt={alt}
  loading="lazy"
  decoding="async"
/>
```

### Format Preference

Use modern formats: `avif` > `webp` > `png`/`jpg`.

---

## Network Performance

### TanStack Query Caching Strategy

| Data Type | staleTime | gcTime |
|---|---|---|
| Static reference data (countries, categories) | 30 minutes | 1 hour |
| User profile | 5 minutes | 10 minutes |
| List data (paginated) | 1 minute | 5 minutes |
| Dashboard metrics | 30 seconds | 2 minutes |
| Real-time data | 0 (always stale) | 1 minute |

### Prefetching Critical Data

```typescript
// In router loader — prefetch before page renders
export async function loader() {
  await queryClient.ensureQueryData({
    queryKey: userKeys.lists(),
    queryFn: () => userApi.list(),
  });
  return null;
}
```

### Request Deduplication

TanStack Query deduplicates identical in-flight requests automatically.
Ensure query keys are stable (use the factory pattern).

---

## Web Vitals Targets

| Metric | Target | Measurement |
|---|---|---|
| LCP (Largest Contentful Paint) | < 2.5s | Time to render largest visible element |
| FID (First Input Delay) | < 100ms | Time from first interaction to response |
| CLS (Cumulative Layout Shift) | < 0.1 | Visual stability score |
| INP (Interaction to Next Paint) | < 200ms | Responsiveness of interactions |
| TTFB (Time to First Byte) | < 800ms | Server response time |

### Preventing CLS

- Always set explicit `width` and `height` on images and videos.
- Use `aspect-ratio` CSS for responsive media containers.
- Reserve space for async content with skeleton placeholders.
- Never insert content above existing content after page load.

---

## Build Performance

### Development Server

```typescript
// vite.config.ts — development optimizations
export default defineConfig({
  server: {
    warmup: {
      clientFiles: ['./src/main.tsx', './src/app/App.tsx'],
    },
  },
});
```

### Production Build Targets

| Metric | Target |
|---|---|
| Initial JS bundle | < 200 KB (gzipped) |
| Total JS (all chunks) | < 500 KB (gzipped) |
| CSS | < 50 KB (gzipped) |
| Build time | < 30 seconds |

---

## Performance Monitoring

### Web Vitals Reporting

```typescript
// src/lib/vitals.ts
import { onCLS, onFID, onLCP, onINP, onTTFB } from 'web-vitals';

export function reportWebVitals() {
  onCLS(sendToAnalytics);
  onFID(sendToAnalytics);
  onLCP(sendToAnalytics);
  onINP(sendToAnalytics);
  onTTFB(sendToAnalytics);
}

function sendToAnalytics(metric: { name: string; value: number; id: string }) {
  // Send to telemetry endpoint
  navigator.sendBeacon('/api/vitals', JSON.stringify(metric));
}
```

---

## Rules

1. **Route-level code splitting is mandatory** — no eager page imports.
2. **Add memoization after measuring** — don't pre-optimize.
3. **Virtualize lists over 100 items** — no rendering thousands of DOM nodes.
4. **All images are lazy-loaded** except above-the-fold hero images.
5. **Monitor Web Vitals** — performance regression is a bug.
6. **Initial bundle under 200 KB gzipped** — enforce via CI.
