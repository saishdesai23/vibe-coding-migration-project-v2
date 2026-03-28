# Accessibility Standards — React / TypeScript (WCAG 2.1 AA)

## Compliance Target

All generated applications must meet **WCAG 2.1 Level AA** compliance.

---

## Semantic HTML

### Use the Correct Element for the Job

| Purpose | Element | NOT |
|---|---|---|
| Navigation | `<nav>` | `<div className="nav">` |
| Page heading | `<h1>`–`<h6>` | `<div className="heading">` |
| Button action | `<button>` | `<div onClick>`, `<a onClick>` |
| Link navigation | `<a href>` | `<button>` for page navigation |
| Form field | `<input>`, `<select>`, `<textarea>` | Custom div-based controls without ARIA |
| List of items | `<ul>` / `<ol>` + `<li>` | Nested `<div>`s |
| Table data | `<table>` + `<thead>` + `<tbody>` | Grid of `<div>`s for tabular data |
| Main content | `<main>` | `<div id="main">` |

### Heading Hierarchy

- Every page has exactly one `<h1>`.
- Headings never skip levels (no `<h1>` → `<h3>`).
- Headings reflect document structure, not visual styling.

---

## Keyboard Navigation

### All Interactive Elements Must Be Keyboard Accessible

- `Tab` moves focus forward through interactive elements.
- `Shift+Tab` moves focus backward.
- `Enter` or `Space` activates buttons.
- `Enter` activates links.
- `Escape` closes modals, dropdowns, and popovers.
- Arrow keys navigate within composite widgets (tabs, menus, radio groups).

### Focus Management

```typescript
// Focus trap for modals
import { useEffect, useRef } from 'react';

export function Modal({ isOpen, onClose, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog ref={dialogRef} onClose={onClose}>
      {children}
    </dialog>
  );
}
```

### Visible Focus Indicators

```css
/* Global focus styles — never remove outline without replacement */
:focus-visible {
  outline: 2px solid var(--color-border-focus);
  outline-offset: 2px;
}

/* Remove default for mouse users */
:focus:not(:focus-visible) {
  outline: none;
}
```

### Skip Navigation Link

```typescript
// First element in <body>
<a href="#main-content" className={styles.skipLink}>
  Skip to main content
</a>

// Target
<main id="main-content">...</main>
```

```css
.skipLink {
  position: absolute;
  left: -10000px;
  top: auto;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

.skipLink:focus {
  position: static;
  width: auto;
  height: auto;
}
```

---

## ARIA Patterns

### Rules

1. **First rule of ARIA:** Don't use ARIA if a native HTML element works.
2. **ARIA roles, states, and properties must be kept in sync** with visual state.
3. **Never use `role="presentation"` or `aria-hidden="true"`** on focusable elements.

### Common ARIA Patterns

#### Alerts and Status Messages

```typescript
<div role="alert">
  {error.message}
</div>

<div role="status" aria-live="polite">
  {successMessage}
</div>
```

#### Loading States

```typescript
<div aria-busy={isLoading} aria-live="polite">
  {isLoading ? <Spinner aria-label="Loading users" /> : <UserList users={users} />}
</div>
```

#### Expandable Sections

```typescript
<button
  aria-expanded={isOpen}
  aria-controls="section-content"
  onClick={toggle}
>
  Section Title
</button>
<div id="section-content" role="region" hidden={!isOpen}>
  {content}
</div>
```

#### Tabs

```typescript
<div role="tablist" aria-label="Account settings">
  <button role="tab" aria-selected={activeTab === 'profile'} aria-controls="panel-profile">
    Profile
  </button>
  <button role="tab" aria-selected={activeTab === 'security'} aria-controls="panel-security">
    Security
  </button>
</div>
<div id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" hidden={activeTab !== 'profile'}>
  ...
</div>
```

---

## Form Accessibility

### Every Input Must Have a Label

```typescript
// Visible label (preferred)
<label htmlFor="email">Email address</label>
<input id="email" type="email" {...register('email')} />

// Hidden label (only when visual context is clear, e.g., search)
<label htmlFor="search" className="sr-only">Search</label>
<input id="search" type="search" placeholder="Search..." />
```

### Error Association

```typescript
<label htmlFor="password">Password</label>
<input
  id="password"
  type="password"
  aria-invalid={!!errors.password}
  aria-describedby={errors.password ? 'password-error' : 'password-hint'}
  {...register('password')}
/>
<span id="password-hint">Must be at least 8 characters</span>
{errors.password && (
  <span id="password-error" role="alert">
    {errors.password.message}
  </span>
)}
```

### Required Fields

```typescript
<label htmlFor="name">
  Name <span aria-hidden="true">*</span>
</label>
<input id="name" required aria-required="true" {...register('name')} />
```

---

## Color and Contrast

- **Text contrast ratio:** Minimum 4.5:1 for normal text, 3:1 for large text (18px+ or 14px+ bold).
- **UI component contrast:** Minimum 3:1 against adjacent colors.
- **Never convey information by color alone** — use icons, text labels, or patterns as secondary indicators.

```css
/* Status indicators — color + icon */
.success { color: var(--color-success); } /* + checkmark icon */
.error { color: var(--color-error); }     /* + X icon */
.warning { color: var(--color-warning); } /* + triangle icon */
```

---

## Images and Media

### Alt Text

```typescript
// Informative image — describe content
<img src={chart} alt="Sales increased 23% from Q1 to Q2 2024" />

// Decorative image — empty alt
<img src={divider} alt="" role="presentation" />

// Complex image — link to long description
<figure>
  <img src={diagram} alt="System architecture overview" aria-describedby="arch-desc" />
  <figcaption id="arch-desc">
    The system consists of three tiers: ...
  </figcaption>
</figure>
```

### Icons

```typescript
// Icon with text label — hide icon from screen readers
<button>
  <TrashIcon aria-hidden="true" />
  Delete
</button>

// Icon-only button — provide accessible name
<button aria-label="Delete item">
  <TrashIcon aria-hidden="true" />
</button>
```

---

## Screen Reader Utility Classes

```css
/* Visually hidden but available to screen readers */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

---

## Testing Accessibility

| Tool | When |
|---|---|
| axe-core (via @axe-core/react) | Development — browser console warnings |
| eslint-plugin-jsx-a11y | Lint time — catches common a11y issues |
| Playwright + axe | CI — automated a11y scans on rendered pages |
| Manual keyboard testing | QA — verify all flows are keyboard-navigable |
| Screen reader testing (NVDA/VoiceOver) | QA — verify announcements and navigation |

### Automated a11y Test

```typescript
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

it('has no accessibility violations', async () => {
  const { container } = render(<UserProfile user={mockUser} />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```
