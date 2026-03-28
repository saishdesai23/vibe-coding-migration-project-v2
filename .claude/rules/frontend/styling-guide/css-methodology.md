# CSS Methodology — React / TypeScript

## Recommended Approach: CSS Modules + Utility Classes

The default styling approach combines **CSS Modules** for component-scoped styles
with a minimal set of **utility classes** for layout primitives. This provides
encapsulation without the runtime cost of CSS-in-JS.

### Technology Stack

| Tool | Purpose |
|---|---|
| CSS Modules (`*.module.css`) | Component-scoped class names |
| PostCSS | Transforms (nesting, autoprefixer) |
| CSS Custom Properties | Theming and design tokens |
| Utility classes (optional Tailwind) | Layout, spacing, display utilities |

---

## CSS Modules

### File Convention

Each component gets a co-located CSS Module file:

```
UserProfile/
├── UserProfile.tsx
├── UserProfile.module.css
└── index.ts
```

### Usage Pattern

```css
/* UserProfile.module.css */
.container {
  display: flex;
  gap: var(--spacing-4);
  padding: var(--spacing-6);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
}

.name {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
}

.email {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}
```

```typescript
import styles from './UserProfile.module.css';

export function UserProfile({ user }: UserProfileProps) {
  return (
    <div className={styles.container}>
      <h2 className={styles.name}>{user.name}</h2>
      <span className={styles.email}>{user.email}</span>
    </div>
  );
}
```

### Conditional Classes

Use the `clsx` utility for conditional class composition:

```typescript
import clsx from 'clsx';
import styles from './Button.module.css';

export function Button({ variant, size, disabled, className, children }: ButtonProps) {
  return (
    <button
      className={clsx(
        styles.button,
        styles[variant],
        styles[size],
        disabled && styles.disabled,
        className,
      )}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
```

---

## Naming Conventions

### CSS Module Class Names

- Use **camelCase** for class names (they become JavaScript property keys).
- Name classes by their purpose, not their appearance.

```css
/* CORRECT */
.pageHeader { }
.actionBar { }
.primaryAction { }

/* WRONG — describes appearance */
.blueBox { }
.bigText { }
.floatLeft { }
```

### BEM-Like Structure Within Modules

Since CSS Modules provide scoping, BEM prefixes are unnecessary. Use simple,
descriptive names for the block, and nested selectors for elements/modifiers:

```css
.card { }
.card.elevated { box-shadow: var(--shadow-lg); }
.header { }
.body { }
.footer { }
```

---

## CSS Custom Properties for Theming

All colors, spacing, typography, and other tokens are defined as CSS custom
properties. See `design-tokens.md` for the full token system.

```css
/* Never use raw values — always reference tokens */

/* WRONG */
.heading {
  color: #1a1a1a;
  font-size: 24px;
  margin-bottom: 16px;
}

/* CORRECT */
.heading {
  color: var(--color-text-primary);
  font-size: var(--font-size-xl);
  margin-bottom: var(--spacing-4);
}
```

---

## Layout Patterns

### Flexbox for One-Dimensional Layout

```css
.row {
  display: flex;
  align-items: center;
  gap: var(--spacing-3);
}

.stack {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-4);
}
```

### CSS Grid for Two-Dimensional Layout

```css
.pageGrid {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  grid-template-rows: var(--header-height) 1fr;
  min-height: 100vh;
}

.cardGrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--spacing-6);
}
```

### Container Queries (Progressive Enhancement)

```css
.card {
  container-type: inline-size;
}

@container (min-width: 400px) {
  .cardContent {
    flex-direction: row;
  }
}
```

---

## Animation Standards

### Prefer CSS Transitions for Simple State Changes

```css
.button {
  transition: background-color 150ms ease, transform 100ms ease;
}

.button:hover {
  background-color: var(--color-primary-hover);
}

.button:active {
  transform: scale(0.98);
}
```

### Use CSS Animations for Complex Sequences

```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.enter {
  animation: fadeIn 200ms ease-out;
}
```

### Respect Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Z-Index Scale

Use a defined z-index scale to prevent stacking context conflicts:

```css
:root {
  --z-base: 0;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-overlay: 300;
  --z-modal: 400;
  --z-popover: 500;
  --z-toast: 600;
  --z-tooltip: 700;
}
```

---

## CSS Rules

1. **No inline styles** except for truly dynamic values (e.g., `style={{ width: `${percent}%` }}`).
2. **No `!important`** except in the reduced-motion reset.
3. **No global styles** except in `src/styles/global.css` (resets, font loading, custom properties).
4. **No CSS-in-JS** (styled-components, Emotion) — use CSS Modules for scoping.
5. **No magic numbers** — use design tokens for all spacing, sizing, and color values.
6. **Mobile-first media queries** — default styles target mobile, `min-width` queries add complexity.
