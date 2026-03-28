# Design Tokens — React / TypeScript

## Token Architecture

Design tokens are implemented as CSS custom properties defined in a global
stylesheet and consumed by all components via `var()` references. This enables
runtime theming (light/dark) without rebuild.

---

## Color Tokens

### Semantic Color Scale

```css
:root {
  /* Primary brand */
  --color-primary-50: #eff6ff;
  --color-primary-100: #dbeafe;
  --color-primary-200: #bfdbfe;
  --color-primary-300: #93c5fd;
  --color-primary-400: #60a5fa;
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;
  --color-primary-800: #1e40af;
  --color-primary-900: #1e3a8a;

  /* Semantic mappings */
  --color-primary: var(--color-primary-600);
  --color-primary-hover: var(--color-primary-700);
  --color-primary-active: var(--color-primary-800);
  --color-primary-subtle: var(--color-primary-50);

  /* Feedback colors */
  --color-success: #16a34a;
  --color-success-subtle: #f0fdf4;
  --color-warning: #ca8a04;
  --color-warning-subtle: #fefce8;
  --color-error: #dc2626;
  --color-error-subtle: #fef2f2;
  --color-info: #2563eb;
  --color-info-subtle: #eff6ff;

  /* Neutral / text */
  --color-text-primary: #0f172a;
  --color-text-secondary: #475569;
  --color-text-tertiary: #94a3b8;
  --color-text-disabled: #cbd5e1;
  --color-text-inverse: #ffffff;

  /* Surfaces */
  --color-surface: #ffffff;
  --color-surface-elevated: #ffffff;
  --color-surface-sunken: #f8fafc;
  --color-background: #f1f5f9;

  /* Borders */
  --color-border: #e2e8f0;
  --color-border-strong: #cbd5e1;
  --color-border-focus: var(--color-primary);
}
```

### Dark Mode Overrides

```css
[data-theme='dark'] {
  --color-text-primary: #f1f5f9;
  --color-text-secondary: #94a3b8;
  --color-text-tertiary: #64748b;
  --color-text-disabled: #475569;
  --color-text-inverse: #0f172a;

  --color-surface: #0f172a;
  --color-surface-elevated: #1e293b;
  --color-surface-sunken: #020617;
  --color-background: #020617;

  --color-border: #1e293b;
  --color-border-strong: #334155;

  --color-primary-subtle: #172554;
  --color-success-subtle: #052e16;
  --color-warning-subtle: #422006;
  --color-error-subtle: #450a0a;
  --color-info-subtle: #172554;
}
```

---

## Spacing Scale

Based on a 4px base unit:

```css
:root {
  --spacing-0: 0;
  --spacing-0-5: 2px;
  --spacing-1: 4px;
  --spacing-1-5: 6px;
  --spacing-2: 8px;
  --spacing-2-5: 10px;
  --spacing-3: 12px;
  --spacing-3-5: 14px;
  --spacing-4: 16px;
  --spacing-5: 20px;
  --spacing-6: 24px;
  --spacing-7: 28px;
  --spacing-8: 32px;
  --spacing-9: 36px;
  --spacing-10: 40px;
  --spacing-12: 48px;
  --spacing-14: 56px;
  --spacing-16: 64px;
  --spacing-20: 80px;
  --spacing-24: 96px;
}
```

---

## Typography Scale

```css
:root {
  /* Font families */
  --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  /* Font sizes */
  --font-size-xs: 0.75rem;    /* 12px */
  --font-size-sm: 0.875rem;   /* 14px */
  --font-size-base: 1rem;     /* 16px */
  --font-size-lg: 1.125rem;   /* 18px */
  --font-size-xl: 1.25rem;    /* 20px */
  --font-size-2xl: 1.5rem;    /* 24px */
  --font-size-3xl: 1.875rem;  /* 30px */
  --font-size-4xl: 2.25rem;   /* 36px */

  /* Line heights */
  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;

  /* Font weights */
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  /* Letter spacing */
  --tracking-tight: -0.025em;
  --tracking-normal: 0;
  --tracking-wide: 0.025em;
}
```

### Typography Presets

```css
:root {
  /* Heading presets */
  --text-h1: var(--font-weight-bold) var(--font-size-4xl)/var(--line-height-tight) var(--font-sans);
  --text-h2: var(--font-weight-bold) var(--font-size-3xl)/var(--line-height-tight) var(--font-sans);
  --text-h3: var(--font-weight-semibold) var(--font-size-2xl)/var(--line-height-tight) var(--font-sans);
  --text-h4: var(--font-weight-semibold) var(--font-size-xl)/var(--line-height-tight) var(--font-sans);

  /* Body presets */
  --text-body: var(--font-weight-normal) var(--font-size-base)/var(--line-height-normal) var(--font-sans);
  --text-body-sm: var(--font-weight-normal) var(--font-size-sm)/var(--line-height-normal) var(--font-sans);

  /* UI presets */
  --text-label: var(--font-weight-medium) var(--font-size-sm)/var(--line-height-normal) var(--font-sans);
  --text-caption: var(--font-weight-normal) var(--font-size-xs)/var(--line-height-normal) var(--font-sans);
  --text-code: var(--font-weight-normal) var(--font-size-sm)/var(--line-height-normal) var(--font-mono);
}
```

---

## Border and Radius

```css
:root {
  --radius-none: 0;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --radius-full: 9999px;

  --border-width-thin: 1px;
  --border-width-medium: 2px;
  --border-width-thick: 4px;
}
```

---

## Shadow Scale

```css
:root {
  --shadow-xs: 0 1px 2px rgb(0 0 0 / 0.05);
  --shadow-sm: 0 1px 3px rgb(0 0 0 / 0.1), 0 1px 2px rgb(0 0 0 / 0.06);
  --shadow-md: 0 4px 6px rgb(0 0 0 / 0.1), 0 2px 4px rgb(0 0 0 / 0.06);
  --shadow-lg: 0 10px 15px rgb(0 0 0 / 0.1), 0 4px 6px rgb(0 0 0 / 0.05);
  --shadow-xl: 0 20px 25px rgb(0 0 0 / 0.1), 0 8px 10px rgb(0 0 0 / 0.04);
  --shadow-inner: inset 0 2px 4px rgb(0 0 0 / 0.06);
  --shadow-none: none;
}

[data-theme='dark'] {
  --shadow-xs: 0 1px 2px rgb(0 0 0 / 0.3);
  --shadow-sm: 0 1px 3px rgb(0 0 0 / 0.4), 0 1px 2px rgb(0 0 0 / 0.3);
  --shadow-md: 0 4px 6px rgb(0 0 0 / 0.4), 0 2px 4px rgb(0 0 0 / 0.3);
  --shadow-lg: 0 10px 15px rgb(0 0 0 / 0.4), 0 4px 6px rgb(0 0 0 / 0.3);
  --shadow-xl: 0 20px 25px rgb(0 0 0 / 0.5), 0 8px 10px rgb(0 0 0 / 0.3);
}
```

---

## Breakpoints

```css
:root {
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --breakpoint-2xl: 1536px;
}

/* Usage in media queries (CSS custom properties cannot be used in @media, so use raw values) */
/* @media (min-width: 640px)  → sm */
/* @media (min-width: 768px)  → md */
/* @media (min-width: 1024px) → lg */
/* @media (min-width: 1280px) → xl */
/* @media (min-width: 1536px) → 2xl */
```

---

## Sizing Tokens

```css
:root {
  /* Container widths */
  --container-sm: 640px;
  --container-md: 768px;
  --container-lg: 1024px;
  --container-xl: 1280px;

  /* Component sizing */
  --header-height: 64px;
  --sidebar-width: 256px;
  --sidebar-width-collapsed: 64px;

  /* Interactive element sizing */
  --input-height-sm: 32px;
  --input-height-md: 40px;
  --input-height-lg: 48px;
  --icon-size-sm: 16px;
  --icon-size-md: 20px;
  --icon-size-lg: 24px;
}
```

---

## Transition Tokens

```css
:root {
  --duration-fast: 100ms;
  --duration-normal: 200ms;
  --duration-slow: 300ms;
  --duration-slower: 500ms;

  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

---

## Token Usage Rules

1. **Never use raw color values** — always reference `--color-*` tokens.
2. **Never use raw spacing values** — always reference `--spacing-*` tokens.
3. **Never use raw font sizes** — always reference `--font-size-*` tokens.
4. **Dark mode is toggled via `data-theme` attribute** — never duplicate color definitions.
5. **Add new tokens to this file first** — then consume them in component styles.
6. **Tokens are the single source of truth** — if a value appears in more than one place, it must be a token.
