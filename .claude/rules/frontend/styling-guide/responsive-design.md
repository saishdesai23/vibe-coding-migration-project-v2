# Responsive Design Standards — React / TypeScript

## Mobile-First Approach

All styles target the smallest viewport by default. Complexity is added via
`min-width` media queries as the viewport grows.

```css
/* Base: mobile */
.grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--spacing-4);
}

/* Tablet */
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
    gap: var(--spacing-6);
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

---

## Breakpoint Strategy

| Name | Min-Width | Target |
|---|---|---|
| `sm` | 640px | Large phones (landscape) |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small desktops / large tablets |
| `xl` | 1280px | Standard desktops |
| `2xl` | 1536px | Large desktops |

### Rules

- Design for **320px minimum** — never assume a wider minimum viewport.
- Breakpoints are guidelines, not rigid targets. Use the breakpoint where the content needs it.
- Avoid device-specific breakpoints (e.g., "iPhone 14 Pro").
- Use **at most 3 breakpoints** per component — most components need only 1-2.

---

## Layout Patterns

### Responsive Container

```css
.container {
  width: 100%;
  max-width: var(--container-xl);
  margin-inline: auto;
  padding-inline: var(--spacing-4);
}

@media (min-width: 768px) {
  .container {
    padding-inline: var(--spacing-6);
  }
}

@media (min-width: 1280px) {
  .container {
    padding-inline: var(--spacing-8);
  }
}
```

### Sidebar Layout (Responsive)

```css
.layout {
  display: grid;
  grid-template-columns: 1fr;
}

@media (min-width: 1024px) {
  .layout {
    grid-template-columns: var(--sidebar-width) 1fr;
  }
}
```

### Card Grid (Auto-Responsive)

Prefer `auto-fill` / `auto-fit` with `minmax` for grids that adapt without media queries:

```css
.cardGrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--spacing-6);
}
```

---

## Responsive Typography

Use `clamp()` for fluid typography that scales between breakpoints without
discrete jumps:

```css
.heading {
  font-size: clamp(var(--font-size-2xl), 4vw, var(--font-size-4xl));
}

.body {
  font-size: clamp(var(--font-size-sm), 2vw, var(--font-size-base));
}
```

---

## Responsive Images

```typescript
// Responsive image component
export function ResponsiveImage({ src, alt, sizes }: ResponsiveImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      sizes={sizes ?? '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw'}
      loading="lazy"
      decoding="async"
      style={{ width: '100%', height: 'auto' }}
    />
  );
}
```

---

## Touch Targets

- Minimum touch target size: **44x44 CSS pixels** (WCAG 2.5.5).
- Add padding to increase hit area without changing visual size.

```css
.iconButton {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  min-height: 44px;
  padding: var(--spacing-2);
}
```

---

## Responsive Component Pattern in React

Use the `useMediaQuery` hook for behavior changes (not just styling):

```typescript
import { useMediaQuery } from '@/hooks/useMediaQuery';

export function Navigation() {
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  return isDesktop ? <DesktopNav /> : <MobileNav />;
}
```

### Rules

- Use CSS for layout/styling responsiveness — do not conditionally render for visual-only differences.
- Use `useMediaQuery` only when the **component tree** differs (e.g., sidebar vs bottom nav).
- Use container queries where supported for component-intrinsic responsiveness.

---

## Responsive Spacing

Increase spacing at larger viewports for visual breathing room:

```css
.section {
  padding-block: var(--spacing-8);
}

@media (min-width: 768px) {
  .section {
    padding-block: var(--spacing-12);
  }
}

@media (min-width: 1280px) {
  .section {
    padding-block: var(--spacing-16);
  }
}
```

---

## Viewport Units

- Use `dvh` (dynamic viewport height) instead of `vh` to account for mobile browser chrome.
- Use `svw` / `svh` when you need the smallest viewport measurement.

```css
.fullScreen {
  min-height: 100dvh;
}
```

---

## Testing Responsive Layouts

- Test at **320px, 768px, 1024px, and 1440px** minimum.
- Verify no horizontal overflow at any standard breakpoint.
- Confirm touch targets meet 44px minimum on mobile viewports.
- Check content reflow — no content should be inaccessible at narrow viewports.
