# Accounting-Basic React

A modern React/TypeScript single-page application migrated from a VB.NET WinForms desktop system. Provides inventory management, supplier tracking, company configuration, and user account management.

## Features

- **Inventory Management** — List, add, search, update, and delete inventory items
- **Supplier Management** — List, add, search, update, and delete suppliers
- **Company Configuration** — First-run setup and profile management
- **User Management** — Admin-only user CRUD with role-based access control
- **Authentication** — JWT-based login with auto-refresh and protected routes

## Tech Stack

- **React 19** with TypeScript 5.6 (strict mode)
- **React Router 7** for client-side routing
- **TanStack Query 5** for server state management
- **Zustand 5** for global app state (auth)
- **React Hook Form + Zod** for form validation
- **CSS Modules** with design tokens for styling
- **Vite 6** for build tooling
- **Vitest + React Testing Library + MSW** for testing

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Installation

```bash
npm install
```

### Development

```bash
cp .env.example .env
npm run dev
```

### Build

```bash
npm run build
```

### Testing

```bash
npm run test        # Watch mode
npm run test:run    # Single run
npm run test:coverage  # With coverage report
```

### Linting & Formatting

```bash
npm run lint
npm run format
npm run typecheck
```

## Project Structure

```
src/
├── app/          # App shell: providers, router
├── components/   # Shared UI components
├── features/     # Feature modules (auth, inventory, suppliers, company, users, dashboard)
├── hooks/        # Shared custom hooks
├── lib/          # Utilities (API client, auth, logger, env)
├── pages/        # Route entry-point components
├── stores/       # Global Zustand stores
├── styles/       # Global styles and design tokens
├── test/         # Test infrastructure
└── types/        # Shared TypeScript types
```

## Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | REST API base URL |
| `VITE_AUTH_DOMAIN` | Cookie domain for auth |
| `VITE_ENABLE_ANALYTICS` | Web Vitals reporting toggle |
