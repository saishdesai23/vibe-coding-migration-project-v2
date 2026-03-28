# Accounting-Basic — Design Document
### VB.NET WinForms → React / TypeScript Migration Blueprint

| Field | Detail |
|---|---|
| **Source Application** | Accounting-Basic — VB.NET (.NET 5.0-windows) WinForms desktop application with SQLite |
| **Target Platform** | React 19 / TypeScript 5.6 — Single Page Application (browser-based) |
| **Version** | 1.0 |
| **Date** | 2026-03-27 |
| **Status** | Implementation-Ready |

---

## Table of Contents

1. [Executive Summary & Migration Overview](#1-executive-summary--migration-overview)
2. [System Architecture (L1)](#2-system-architecture-l1)
3. [Data Model (L2)](#3-data-model-l2)
4. [Component & Business Logic Design (L3)](#4-component--business-logic-design-l3)
5. [Routing & Interaction Model (L4)](#5-routing--interaction-model-l4)
6. [Service & API Layer Design (L5)](#6-service--api-layer-design-l5)
7. [Security & Access Control (L6)](#7-security--access-control-l6)
8. [Test Specification (L7)](#8-test-specification-l7)

---

## 1. Executive Summary & Migration Overview

### 1.1 Migration Scope

Accounting-Basic is a dual-project VB.NET Windows Forms desktop system for inventory management, supplier tracking, company configuration, and user account management. The migration transforms it into a modern React/TypeScript single-page application with a RESTful API backend. The Point Of Sales Simple project is an empty stub and is excluded from the migration scope. [Source: READ-INVENTORY]

| Source Artifact | Count | Notes |
|---|---|---|
| Solutions / Workspaces | 1 | `Accounting Basic.sln` [Source: READ-INVENTORY] |
| Projects | 2 | Accounting Basic (active), Point Of Sales Simple (stub — excluded) [Source: READ-INVENTORY] |
| Screens / Forms | 14 | SCR-01 through SCR-14; 4 stubs (SCR-02, SCR-06, SCR-07, SCR-14) [Source: READ-L4] |
| Modules / Classes (non-screen) | 5 | Initiate, FormatNumber (stub), Message (stub), ApplicationEvents ×2 [Source: READ-INVENTORY] |
| Entities | 6 | Inventory, Supplier, Sales, MyCompany, Management, Security [Source: READ-L2] |
| Business Rules | 10 | RULE-1 through RULE-10 [Source: READ-L3] |
| Service Operations | 14 | OP-01 through OP-14 [Source: READ-L5] |
| Config Files | 9 | App.config, manifests, editor config, launch settings [Source: READ-INVENTORY] |

### 1.2 Technology Stack Decision Table

| Technology | Choice | Version | Justification |
|---|---|---|---|
| Language | TypeScript | ^5.6.0 | Strict mode with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`; ES2022 target [Source: Rules-coding-standards/typescript.md] |
| UI Framework | React | ^19.0.0 | Function components exclusively; no class components [Source: Rules-coding-standards/react-components.md] |
| Routing | React Router | ^7.0.0 | Centralized route definitions with `createBrowserRouter`; lazy-loaded pages [Source: Rules-architecture-standards/routing.md] |
| Server State Management | TanStack Query | ^5.0.0 | All server data flows through query cache; factory-pattern query keys [Source: Rules-coding-standards/state-management.md] |
| Global App State | Zustand | ^5.0.0 | Auth session, notifications; small focused stores with selectors [Source: Rules-coding-standards/state-management.md] |
| Form Management | React Hook Form + Zod | ^7.0.0 / ^3.0.0 | All forms use Zod resolver; validated typed data on submit [Source: Rules-coding-standards/state-management.md] |
| HTTP Client | Fetch (custom wrapper) | Built-in | Centralized `api` client with auth headers, error wrapping, Zod validation [Source: Rules-architecture-standards/data-fetching.md] |
| Testing | Vitest + RTL + MSW + Playwright | ^3.0.0 / ^16.0.0 / ^2.0.0 / ^1.0.0 | Network-level mocking; 80% coverage thresholds [Source: Rules-coding-standards/testing.md] |
| Build Tool | Vite | ^6.0.0 | ES2022 target, manual chunks, source maps [Source: Rules-architecture-standards/ci-cd.md] |
| Styling | CSS Modules + PostCSS | Built-in | Component-scoped styles; CSS custom properties for theming [Source: Rules-styling-guide/css-methodology.md] |
| Linting / Formatting | ESLint + Prettier | ^9.0.0 / ^3.0.0 | `@typescript-eslint/strict-type-checked`; `import/no-cycle` [Source: Rules-architecture-standards/ci-cd.md] |
| Utility | clsx | ^2.0.0 | Conditional class composition [Source: Rules-architecture-standards/ci-cd.md] |
| Validation resolver | @hookform/resolvers | ^3.0.0 | Bridges Zod schemas to React Hook Form [Source: Rules-coding-standards/state-management.md] |

### 1.3 Top Architectural Risks & Mitigations

| # | Risk (from TDD) | Severity | Target Mitigation |
|---|---|---|---|
| 1 | SQL injection in all INSERT and search operations — 9 injection points identified [Source: TDD-D7, Score 18] | Critical | Eliminated by architecture: React SPA calls a REST API; all data access is server-side with parameterized queries. Client-side validates all input with Zod schemas before submission. [Source: Rules-architecture-standards/security.md] |
| 2 | Plaintext password storage with no hashing [Source: TDD-D9, Score 18] | Critical | Passwords hashed server-side with bcrypt before storage. Client never handles raw password storage. Auth tokens stored in-memory (Zustand) or httpOnly cookies — never localStorage. [Source: Rules-architecture-standards/security.md] |
| 3 | Authentication system is non-functional — Login form is a stub [Source: TDD-D9, Score 18] | Critical | Full authentication flow implemented: login form with credential verification, JWT token management, auto-refresh interceptor, protected route layout, logout. [Source: Rules-architecture-standards/security.md] |
| 4 | Zero automated test coverage — no test projects exist [Source: TDD-D6, Score 16] | Critical | Comprehensive test suite: Vitest + RTL for unit/component tests, MSW for API mocking, Playwright for E2E. Coverage thresholds enforced at 80% in CI. [Source: Rules-coding-standards/testing.md] |
| 5 | 12+ empty catch blocks silently swallowing exceptions [Source: TDD-D8, Score 15] | Critical | Global error boundary at app level, feature-level error boundaries per module, typed `ApiError` class with classification methods, structured logger, TanStack Query global error handler. [Source: Rules-coding-standards/error-handling.md] |
| 6 | EOL runtime (.NET 5.0) with no security patches [Source: TDD-D1, Score 15] | Critical | Eliminated: migrating to React/TypeScript running on modern Node.js 20+ toolchain with Vite 6. [Source: Rules-architecture-standards/ci-cd.md] |
| 7 | Zero architecture/modularity — all concerns co-located in form code-behind [Source: TDD-D2, Score 15] | Critical | Feature-first modular architecture with clear separation: components (presentation), hooks (logic), services (API), stores (state), types (contracts). [Source: Rules-architecture-standards/project-structure.md] |
| 8 | No foreign key constraints or data type consistency [Source: TDD-D15, Score 14] | High | All types defined with TypeScript interfaces + Zod runtime validation. API responses validated at service boundary. Referential integrity enforced server-side. [Source: Rules-coding-standards/typescript.md] |
| 9 | Connection string hardcoded in 8 files [Source: TDD-D13, Score 14] | High | Single environment config via `.env` with `VITE_` prefix; type-safe env access with Zod validation at startup. [Source: Rules-architecture-standards/ci-cd.md] |
| 10 | Code duplication — DataGrid setup duplicated 5 times [Source: TDD-D3, Score 12] | High | Shared `DataTable` component in `src/components/ui/` with configurable columns; reused across all list views. [Source: Rules-coding-standards/react-components.md] |
| 11 | No CI/CD pipeline [Source: TDD-D10, Score 11] | High | Full CI pipeline: type-check, lint, format, unit tests, coverage, build, bundle size check, security audit, E2E tests. [Source: Rules-architecture-standards/ci-cd.md] |

### 1.4 Migration Philosophy

| Category | Decision | Rationale |
|---|---|---|
| **Replicate** | Core inventory CRUD (list, add, search, delete), supplier CRUD (list, add, search, delete), company configuration (setup, view), user creation, ID auto-generation logic (RULE-1, RULE-2, RULE-3), partial match search (RULE-8), delete confirmation (RULE-7), clear-after-save (RULE-9), parent refresh (RULE-10) | Core business logic maps cleanly to React components + TanStack Query mutations. [Source: READ-L3] |
| **Redesign** | Authentication (from non-functional stub to full JWT flow), data access (from inline SQL to REST API + TanStack Query), architecture (from monolithic form code-behind to feature-first modules), error handling (from silent swallowing to structured boundaries), state management (from implicit WinForms state to Zustand + TanStack Query), data types (from text-stored numerics to proper TypeScript types) | Source patterns are documented anti-patterns: God components, no module boundaries, prop drilling via globals, direct state mutation. [Source: TDD-D2, TDD-D7, TDD-D9, Rules-anti-patterns/] |
| **Intentionally Drop** | SCR-01 Splash Screen (desktop-only pattern, no web equivalent), SCR-14 POS Main stub (empty — no functionality), SCR-02 POS Login stub (empty — replaced by real login), FormatNumber.vb stub (empty), Message.vb stub (empty), ApplicationEvents.vb stubs (WinForms lifecycle — no equivalent), database auto-initialisation RULE-6 (server responsibility, not client), hardcoded paths | Desktop-specific patterns with no web equivalent. Stubs contain zero implementation. [Source: READ-L1, READ-L4] |
| **Complete (New)** | Login screen with real authentication (SCR-02 redesigned), Update User screen (SCR-06 — stub in source), Delete User screen (SCR-07 — stub in source), input validation on all forms, role-based access control (admin, editor, viewer), dashboard landing page, proper error display UI, loading skeletons | READ identifies these as designed but unimplemented in source. Security requirements mandate auth and RBAC. [Source: READ-L4-SCR-06, READ-L4-SCR-07, READ-L6, TDD-D9] |

### 1.5 Source-to-Target Construct Glossary

| Source Construct | Target Equivalent | Example |
|---|---|---|
| VB.NET WinForm class (`MainForm.vb`) | React function component (`DashboardPage.tsx`) | `MainForm` → `DashboardPage` |
| Form Designer layout (`.Designer.vb`) | JSX + CSS Module | `MainForm.Designer.vb` → `DashboardPage.tsx` + `DashboardPage.module.css` |
| Button click handler (`Button_Add_Item_Click`) | React event handler + mutation hook | `Button1_Click` → `handleSubmit` + `useCreateInventory()` |
| DataGridView binding | React component with TanStack Query data | `DataGrid.DataSource = results` → `<DataTable data={items} columns={columns} />` |
| Inline SQL query (`SELECT * FROM Inventory`) | TanStack Query + API service | `oCmd.ExecuteReader()` → `useInventoryItems()` → `inventoryApi.list()` |
| ADO.NET `SQLiteConnection` + `SQLiteCommand` | Fetch-based API client (`src/lib/api/client.ts`) | `New SQLiteConnection(connectionSTR)` → `api.get('/inventory')` |
| `MsgBox("Success added")` | Toast notification component | `MsgBox()` → `toast.success('Item added')` |
| VB.NET Module (`Initiate.vb`) | No client equivalent (server-side migration) | `Initiate.createDatabase()` → server DB migration |
| Tab pages on MainForm | React Router routes + sidebar navigation | `TabPage_Inventory` → `/inventory` route |
| `TextBox.Text` two-way binding | React Hook Form `register()` | `CompanyName.Text` → `{...register('companyName')}` |
| `ComboBox.SelectedItem` binding | Controlled `<select>` or custom dropdown with RHF | `AddItem_ComboBox_Company_list` → `<select {...register('supplierId')}>` |
| `Try...Catch ex...End Try` (empty catch) | Error boundary + `ApiError` class + user-facing `ErrorMessage` | `Catch ex As Exception` → `<ErrorBoundary>` + `if (error) return <ErrorMessage />` |

[Source: READ-L1, Rules-coding-standards/]

---

## 2. System Architecture (L1)

### 2.1 Application Topology

```mermaid
flowchart TD
    subgraph Presentation["Presentation Layer"]
        A[Pages / Routes] --> B[Feature Components]
        B --> C[Shared UI Components]
        C --> D[CSS Modules + Design Tokens]
    end

    subgraph StateLayer["State Management Layer"]
        E[TanStack Query Cache — Server State]
        F[Zustand Store — Auth / UI State]
        G[React Hook Form — Form State]
        H[URL Search Params — Filter State]
    end

    subgraph ServiceLayer["Service Layer"]
        I[API Client — src/lib/api/client.ts]
        J[Feature Service Modules — inventoryApi, supplierApi, etc.]
    end

    subgraph Backend["Backend API — External"]
        K[REST API Server]
        L[Database — SQLite / PostgreSQL]
    end

    A --> E
    A --> F
    B --> G
    B --> H
    B --> J
    J --> I
    I --> K
    K --> L
```

[Source: READ-L1, Rules-architecture-standards/project-structure.md]

### 2.2 Feature Module Breakdown

| Source Subsystem | Target Feature Module | Scope |
|---|---|---|
| MainForm — Inventory tab, inventory CRUD forms | `src/features/inventory/` | Inventory list, add, search, update, delete (SCR-03 inventory tab, SCR-08, SCR-09, SCR-10) [Source: READ-L1] |
| MainForm — Supplier tab, supplier CRUD forms | `src/features/suppliers/` | Supplier list, add, search, update, delete (SCR-03 supplier tab, SCR-11, SCR-12, SCR-13) [Source: READ-L1] |
| DatabaseMake — Company configuration | `src/features/company/` | Company setup and profile view (SCR-04) [Source: READ-L1] |
| AddUser, UpdateUser, DeleteUser — User management | `src/features/users/` | User CRUD and credential management (SCR-05, SCR-06, SCR-07) [Source: READ-L1] |
| Login form — Authentication | `src/features/auth/` | Login, logout, session management (new — completing SCR-02) [Source: READ-L6] |
| MainForm — Dashboard (company info, navigation) | `src/features/dashboard/` | Landing page with company info and navigation to features [Source: READ-L4-SCR-03] |

### 2.3 Folder Structure

Per Rules-architecture-standards/project-structure.md:

```
Accounting-Basic_React/
├── public/
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── providers.tsx
│   │   └── router.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Button.module.css
│   │   │   ├── Input.tsx
│   │   │   ├── Input.module.css
│   │   │   ├── Select.tsx
│   │   │   ├── Select.module.css
│   │   │   ├── DataTable.tsx
│   │   │   ├── DataTable.module.css
│   │   │   ├── Modal.tsx
│   │   │   ├── Modal.module.css
│   │   │   ├── Card.tsx
│   │   │   ├── Card.module.css
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── index.ts
│   │   ├── layout/
│   │   │   ├── RootLayout.tsx
│   │   │   ├── RootLayout.module.css
│   │   │   ├── AppLayout.tsx
│   │   │   ├── AppLayout.module.css
│   │   │   ├── AuthLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Sidebar.module.css
│   │   │   ├── Header.tsx
│   │   │   ├── Header.module.css
│   │   │   └── index.ts
│   │   └── feedback/
│   │       ├── ErrorBoundary.tsx
│   │       ├── ErrorMessage.tsx
│   │       ├── Spinner.tsx
│   │       ├── Skeleton.tsx
│   │       ├── Toast.tsx
│   │       └── index.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   └── LoginForm.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useLogin.ts
│   │   │   ├── services/
│   │   │   │   └── authApi.ts
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   │   ├── CompanyInfo.tsx
│   │   │   │   └── QuickActions.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useCompanyInfo.ts
│   │   │   └── index.ts
│   │   ├── inventory/
│   │   │   ├── components/
│   │   │   │   ├── InventoryList.tsx
│   │   │   │   ├── InventoryForm.tsx
│   │   │   │   ├── InventorySearch.tsx
│   │   │   │   └── InventoryDeleteDialog.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useInventoryItems.ts
│   │   │   │   ├── useCreateInventory.ts
│   │   │   │   ├── useUpdateInventory.ts
│   │   │   │   ├── useDeleteInventory.ts
│   │   │   │   └── queryKeys.ts
│   │   │   ├── services/
│   │   │   │   └── inventoryApi.ts
│   │   │   ├── types.ts
│   │   │   ├── utils.ts
│   │   │   └── index.ts
│   │   ├── suppliers/
│   │   │   ├── components/
│   │   │   │   ├── SupplierList.tsx
│   │   │   │   ├── SupplierForm.tsx
│   │   │   │   ├── SupplierSearch.tsx
│   │   │   │   └── SupplierDeleteDialog.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useSuppliers.ts
│   │   │   │   ├── useCreateSupplier.ts
│   │   │   │   ├── useUpdateSupplier.ts
│   │   │   │   ├── useDeleteSupplier.ts
│   │   │   │   └── queryKeys.ts
│   │   │   ├── services/
│   │   │   │   └── supplierApi.ts
│   │   │   ├── types.ts
│   │   │   ├── utils.ts
│   │   │   └── index.ts
│   │   ├── company/
│   │   │   ├── components/
│   │   │   │   └── CompanySetupForm.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useCompany.ts
│   │   │   │   ├── useSaveCompany.ts
│   │   │   │   └── queryKeys.ts
│   │   │   ├── services/
│   │   │   │   └── companyApi.ts
│   │   │   ├── types.ts
│   │   │   └── index.ts
│   │   └── users/
│   │       ├── components/
│   │       │   ├── UserList.tsx
│   │       │   ├── UserForm.tsx
│   │       │   └── UserDeleteDialog.tsx
│   │       ├── hooks/
│   │       │   ├── useUsers.ts
│   │       │   ├── useCreateUser.ts
│   │       │   ├── useUpdateUser.ts
│   │       │   ├── useDeleteUser.ts
│   │       │   └── queryKeys.ts
│   │       ├── services/
│   │       │   └── userApi.ts
│   │       ├── types.ts
│   │       └── index.ts
│   ├── hooks/
│   │   ├── useDebounce.ts
│   │   └── useMediaQuery.ts
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   └── errors.ts
│   │   ├── auth/
│   │   │   └── permissions.ts
│   │   ├── env.ts
│   │   ├── logger.ts
│   │   ├── queryClient.ts
│   │   └── routes.ts
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── InventoryPage.tsx
│   │   ├── InventoryAddPage.tsx
│   │   ├── InventoryEditPage.tsx
│   │   ├── SuppliersPage.tsx
│   │   ├── SupplierAddPage.tsx
│   │   ├── SupplierEditPage.tsx
│   │   ├── CompanySetupPage.tsx
│   │   ├── UsersPage.tsx
│   │   ├── UserAddPage.tsx
│   │   ├── UserEditPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── UnauthorizedPage.tsx
│   ├── stores/
│   │   └── authStore.ts
│   ├── styles/
│   │   ├── global.css
│   │   └── tokens.css
│   ├── test/
│   │   ├── setup.ts
│   │   ├── utils.tsx
│   │   └── mocks/
│   │       ├── handlers.ts
│   │       ├── server.ts
│   │       └── factories.ts
│   ├── types/
│   │   ├── api.ts
│   │   └── common.ts
│   ├── main.tsx
│   └── vite-env.d.ts
├── e2e/
│   ├── fixtures/
│   ├── auth.spec.ts
│   ├── inventory.spec.ts
│   ├── suppliers.spec.ts
│   └── company.spec.ts
├── .env.example
├── .eslintrc.cjs
├── .prettierrc
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

[Source: Rules-architecture-standards/project-structure.md]

### 2.4 Environment Configuration

| Variable | Development | Staging | Production | Notes |
|---|---|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:3000/api` | `https://staging-api.example.com/api` | `https://api.example.com/api` | REST API base URL |
| `VITE_AUTH_DOMAIN` | `localhost` | `staging.example.com` | `example.com` | Cookie domain for auth |
| `VITE_ENABLE_ANALYTICS` | `false` | `true` | `true` | Web Vitals reporting toggle |

All variables use `VITE_` prefix and are validated at startup with Zod. [Source: Rules-architecture-standards/ci-cd.md]

### 2.5 Build & Bundling Architecture

- **Build tool:** Vite 6 with `@vitejs/plugin-react`; ES2022 target for modern browser output. [Source: Rules-architecture-standards/ci-cd.md]
- **Code splitting:** Route-based splitting via React Router `lazy()`; manual chunks for `vendor` (react, react-dom), `router` (react-router-dom), `query` (@tanstack/react-query). [Source: Rules-architecture-standards/performance.md]
- **Bundle budget:** Initial JS < 200 KB gzipped; total JS < 500 KB gzipped; CSS < 50 KB gzipped. [Source: Rules-architecture-standards/performance.md]
- **Tree shaking:** ESM imports only; no `require()`. Path alias `@/` → `src/`. [Source: Rules-architecture-standards/performance.md]
- **Source maps:** Enabled in production for debugging. [Source: Rules-architecture-standards/ci-cd.md]

### 2.6 Third-Party Dependencies

| Package | Version | Justification |
|---|---|---|
| `react` | ^19.0.0 | UI framework [Source: Rules-architecture-standards/ci-cd.md] |
| `react-dom` | ^19.0.0 | React DOM renderer [Source: Rules-architecture-standards/ci-cd.md] |
| `react-router-dom` | ^7.0.0 | Client-side routing [Source: Rules-architecture-standards/ci-cd.md] |
| `@tanstack/react-query` | ^5.0.0 | Server state management, caching, background refresh [Source: Rules-architecture-standards/ci-cd.md] |
| `zustand` | ^5.0.0 | Global app state (auth, notifications) [Source: Rules-architecture-standards/ci-cd.md] |
| `zod` | ^3.0.0 | Runtime type validation at API boundaries and forms [Source: Rules-architecture-standards/ci-cd.md] |
| `react-hook-form` | ^7.0.0 | Form state management [Source: Rules-architecture-standards/ci-cd.md] |
| `@hookform/resolvers` | ^3.0.0 | Zod integration for React Hook Form [Source: Rules-architecture-standards/ci-cd.md] |
| `clsx` | ^2.0.0 | Conditional CSS class composition [Source: Rules-architecture-standards/ci-cd.md] |
| `typescript` | ^5.6.0 | Type system [Source: Rules-architecture-standards/ci-cd.md] |
| `vite` | ^6.0.0 | Build tool [Source: Rules-architecture-standards/ci-cd.md] |
| `@vitejs/plugin-react` | ^4.0.0 | Vite React plugin [Source: Rules-architecture-standards/ci-cd.md] |
| `vitest` | ^3.0.0 | Test runner [Source: Rules-architecture-standards/ci-cd.md] |
| `@testing-library/react` | ^16.0.0 | Component testing [Source: Rules-architecture-standards/ci-cd.md] |
| `@testing-library/user-event` | ^14.0.0 | User interaction simulation [Source: Rules-architecture-standards/ci-cd.md] |
| `@testing-library/jest-dom` | ^6.0.0 | DOM matchers [Source: Rules-architecture-standards/ci-cd.md] |
| `msw` | ^2.0.0 | Network-level API mocking [Source: Rules-architecture-standards/ci-cd.md] |
| `playwright` | ^1.0.0 | E2E browser testing [Source: Rules-architecture-standards/ci-cd.md] |
| `eslint` | ^9.0.0 | Linting [Source: Rules-architecture-standards/ci-cd.md] |
| `prettier` | ^3.0.0 | Code formatting [Source: Rules-architecture-standards/ci-cd.md] |

---

## 3. Data Model (L2)

All type definitions derived from READ-L2 entities and adapted per Rules-coding-standards/typescript.md.

### 3.1 Entity Type Definitions

```typescript
/**
 * InventoryItem — maps to source entity: Inventory
 * Source: READ-L2-Inventory
 * Migration: Item_Id changed from INT to string; Quantity from Text to number;
 * UnitPrice/UnitTax from floating-point NUM to number (cents for precision)
 */
interface InventoryItem {
  id: string;                // Maps to Item_Id — auto-generated (RULE-2)
  code: string;              // Product code — required, used for search
  productName: string;       // Display name of product
  supplierId: string;        // FK to Supplier.id — was Company_Id (no FK in source)
  quantity: number;          // Stock quantity — was stored as NCHAR text [DQ-4]
  unitPrice: number;         // Price per unit in minor units (cents) [DQ-1]
  unitTax: number;           // Tax per unit in minor units (cents) [DQ-2]
  createdAt: string;         // ISO 8601 — new field [DQ-10]
  updatedAt: string;         // ISO 8601 — new field [DQ-10]
}

/**
 * Supplier — maps to source entity: Supplier
 * Source: READ-L2-Supplier
 * Migration: Composite PK simplified to single id; CashFLOW to number (cents)
 */
interface Supplier {
  id: string;                // Maps to Company_Id — auto-generated (RULE-1) [DQ-12]
  registration: string;      // Business registration number
  companyName: string;       // Legal name — was part of composite PK
  companyAddress: string;    // Physical address
  companyTelephone: string;  // Contact telephone
  cashFlow: number;          // Cash balance in minor units (cents) [DQ-3]
  createdAt: string;         // ISO 8601 — new field [DQ-10]
  updatedAt: string;         // ISO 8601 — new field [DQ-10]
}

/**
 * Sale — maps to source entity: Sales
 * Source: READ-L2-Sales
 * Migration: Date from numeric to ISO 8601; added missing transaction fields [DQ-5, DQ-7]
 */
interface Sale {
  id: number;                // Maps to Id_Receipt
  date: string;              // ISO 8601 datetime with timezone [DQ-5]
  inventoryItemId: string;   // FK to InventoryItem.id — was Item_Id
  quantitySold: number;      // New field — missing from source [DQ-7]
  unitPriceAtSale: number;   // New field — price snapshot in minor units [DQ-7]
  totalAmount: number;       // New field — calculated total in minor units [DQ-7]
  status: SaleStatus;        // New field — workflow state
}

/**
 * Company — maps to source entity: MyCompany (singleton)
 * Source: READ-L2-MyCompany
 * Migration: Tax from Text to number; Currency validated against enum [DQ-6]
 */
interface Company {
  id: string;                // Maps to MyCompany_Id — auto-generated (RULE-3)
  companyName: string;       // Business display name
  companyRegistration: string; // Business registration / tax ID
  companyAddress: string;    // Registered address
  companyTelephone: string;  // Primary contact
  taxRate: number;           // Tax rate as decimal (e.g., 0.06 for 6%) [DQ-6]
  currency: Currency;        // Validated currency code
}

/**
 * Employee — maps to source entity: Management
 * Source: READ-L2-Management
 * Migration: Duty from free-text to UserRole enum; added isActive and audit fields
 */
interface Employee {
  id: string;                // Maps to Id_UserName
  contactNumber: string;     // Employee contact telephone
  address: string;           // Residential address
  role: UserRole;            // Maps to Duty — was free-text [DQ: typed enum]
  isActive: boolean;         // New — soft-delete capability
  createdAt: string;         // ISO 8601 [DQ-10]
  updatedAt: string;         // ISO 8601 [DQ-10]
}

/**
 * User — maps to source entity: Security
 * Source: READ-L2-Security
 * Migration: Password NEVER exposed to client; added audit fields [DQ-8]
 */
interface User {
  id: number;                // Maps to Log_Id
  username: string;          // Maps to Name — login identifier
  role: UserRole;            // New — linked to Employee.role
  isActive: boolean;         // New — account lock/deactivation
  lastLoginAt: string | undefined;  // New — audit
  createdAt: string;         // ISO 8601 [DQ-10]
  updatedAt: string;         // ISO 8601 [DQ-10]
}
```

### 3.2 Enum / Constant Definitions

```typescript
/**
 * UserRole — derived from: Management.Duty (free-text) + Security layer requirements
 * Source: READ-L2, READ-L6
 */
type UserRole = 'admin' | 'editor' | 'viewer';

/**
 * Currency — derived from: MyCompany.Currency dropdown values
 * Source: READ-L2-MyCompany, READ-L3 domain constants
 */
type Currency = 'RM' | 'USD';

/**
 * SaleStatus — new: workflow state for sales transactions
 * Source: READ-L2-Sales migration notes
 */
type SaleStatus = 'draft' | 'complete' | 'cancelled';

/**
 * InventoryFilterType — derived from: OP-03 filter options
 * Source: READ-L5-OP-03
 */
type InventoryFilterType = 'code' | 'name' | 'none';

/**
 * Domain constants — derived from: READ-L3 domain constants
 * Source: READ-L3
 */
export const COMPANY_ID_PREFIX = 'SLite_' as const;
export const ITEM_ID_SEPARATOR = '_' as const;
export const PRICE_FORMAT_DECIMALS = 2 as const;

export const CURRENCIES: readonly Currency[] = ['RM', 'USD'] as const;
```

### 3.3 API DTO Types

```typescript
// ── Inventory Request/Response DTOs ──────────────────────────

/** CreateInventoryRequest — maps to READ-L5-OP-07 */
interface CreateInventoryRequest {
  code: string;
  productName: string;
  supplierId: string;
  quantity: number;
  unitPrice: number;
  unitTax: number;
}

/** UpdateInventoryRequest — maps to READ-L5 (completing update) */
interface UpdateInventoryRequest {
  code?: string;
  productName?: string;
  supplierId?: string;
  quantity?: number;
  unitPrice?: number;
  unitTax?: number;
}

/** InventorySearchParams — maps to READ-L5-OP-08, OP-09 */
interface InventorySearchParams {
  q?: string;
  filterBy?: 'code' | 'name';
  page?: number;
  pageSize?: number;
}

// ── Supplier Request/Response DTOs ──────────────────────────

/** CreateSupplierRequest — maps to READ-L5-OP-11 */
interface CreateSupplierRequest {
  companyName: string;
  registration: string;
  companyAddress: string;
  companyTelephone: string;
  cashFlow: number;
}

/** UpdateSupplierRequest — maps to READ-L5 (completing update) */
interface UpdateSupplierRequest {
  companyName?: string;
  registration?: string;
  companyAddress?: string;
  companyTelephone?: string;
  cashFlow?: number;
}

/** SupplierSearchParams — maps to READ-L5-OP-12 */
interface SupplierSearchParams {
  q?: string;
  page?: number;
  pageSize?: number;
}

// ── Company Request/Response DTOs ──────────────────────────

/** SaveCompanyRequest — maps to READ-L5-OP-05 */
interface SaveCompanyRequest {
  companyName: string;
  companyRegistration: string;
  companyAddress: string;
  companyTelephone: string;
  taxRate: number;
  currency: Currency;
}

// ── User Request/Response DTOs ──────────────────────────

/** CreateUserRequest — maps to READ-L5-OP-06 */
interface CreateUserRequest {
  username: string;
  password: string;
  role: UserRole;
}

/** UpdateUserRequest — completing SCR-06 stub */
interface UpdateUserRequest {
  username?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
}

// ── Auth DTOs ──────────────────────────

/** LoginRequest — completing non-functional SCR-02 */
interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  user: User;
  accessToken: string;
}

// ── Generic Response Wrappers ──────────────────────────

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface ApiErrorResponse {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
```

### 3.4 Form State Types

```typescript
/** InventoryFormValues — used by InventoryForm (SCR-08, SCR-09) */
interface InventoryFormValues {
  code: string;
  productName: string;
  supplierId: string;
  quantity: number;
  unitPrice: number;
  unitTax: number;
}

/** SupplierFormValues — used by SupplierForm (SCR-11, SCR-12) */
interface SupplierFormValues {
  companyName: string;
  registration: string;
  companyAddress: string;
  companyTelephone: string;
  cashFlow: number;
}

/** CompanyFormValues — used by CompanySetupForm (SCR-04) */
interface CompanyFormValues {
  companyName: string;
  companyRegistration: string;
  companyAddress: string;
  companyTelephone: string;
  taxRate: number;
  currency: Currency;
}

/** UserFormValues — used by UserForm (SCR-05, SCR-06) */
interface UserFormValues {
  username: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
}

/** LoginFormValues — used by LoginForm (SCR-02 redesigned) */
interface LoginFormValues {
  username: string;
  password: string;
}
```

### 3.5 Validation Schemas

Per Rules-coding-standards/state-management.md — all forms use Zod with `@hookform/resolvers`:

```typescript
import { z } from 'zod';

/** InventorySchema — enforces RULE-2 (code required), INVARIANT-2, INVARIANT-3 */
export const InventorySchema = z.object({
  code: z.string().min(1, 'Product code is required'),           // INVARIANT-2 [Source: READ-L3]
  productName: z.string().min(1, 'Product name is required'),
  supplierId: z.string().min(1, 'Supplier is required'),         // INVARIANT-3 [Source: READ-L3]
  quantity: z.number().int().min(0, 'Quantity must be 0 or greater'), // DQ-4 fix
  unitPrice: z.number().min(0, 'Unit price must be 0 or greater'),   // DQ-1 fix
  unitTax: z.number().min(0, 'Tax must be 0 or greater'),           // DQ-2 fix
});

/** SupplierSchema — enforces INVARIANT-4, INVARIANT-5 */
export const SupplierSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),    // INVARIANT-5 [Source: READ-L3]
  registration: z.string().min(1, 'Registration is required'),
  companyAddress: z.string().min(1, 'Address is required'),
  companyTelephone: z.string().min(1, 'Telephone is required'),
  cashFlow: z.number().min(0, 'Cash flow must be 0 or greater'), // DQ-3 fix
});

/** CompanySchema — enforces INVARIANT-8, INVARIANT-9 */
export const CompanySchema = z.object({
  companyName: z.string().min(1, 'Company name is required'),    // INVARIANT-9 [Source: READ-L3]
  companyRegistration: z.string().min(1, 'Registration is required'),
  companyAddress: z.string().min(1, 'Address is required'),
  companyTelephone: z.string().min(1, 'Telephone is required'),
  taxRate: z.number().min(0).max(100, 'Tax rate must be between 0 and 100'), // DQ-6 fix
  currency: z.enum(['RM', 'USD']),
});

/** UserSchema — enforces INVARIANT-11, INVARIANT-12 */
export const UserSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'), // TDD-D9 mitigation
  confirmPassword: z.string(),
  role: z.enum(['admin', 'editor', 'viewer']),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords must match',
  path: ['confirmPassword'],
});

/** LoginSchema — completing non-functional auth */
export const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});
```

---

## 4. Component & Business Logic Design (L3)

### 4.1 Component Hierarchy

```
App
├── Providers (QueryClientProvider, RouterProvider)
├── Router
│   ├── RootLayout (ErrorBoundary, Suspense)
│   │   ├── AuthLayout (public routes)
│   │   │   └── LoginPage
│   │   │       └── LoginForm
│   │   ├── ProtectedLayout (auth-required routes)
│   │   │   ├── AppLayout (Header, Sidebar, PageOutlet)
│   │   │   │   ├── DashboardPage
│   │   │   │   │   ├── CompanyInfo
│   │   │   │   │   └── QuickActions
│   │   │   │   ├── InventoryPage
│   │   │   │   │   ├── InventorySearch
│   │   │   │   │   └── InventoryList (DataTable)
│   │   │   │   ├── InventoryAddPage
│   │   │   │   │   └── InventoryForm
│   │   │   │   ├── InventoryEditPage
│   │   │   │   │   └── InventoryForm (edit mode)
│   │   │   │   ├── SuppliersPage
│   │   │   │   │   ├── SupplierSearch
│   │   │   │   │   └── SupplierList (DataTable)
│   │   │   │   ├── SupplierAddPage
│   │   │   │   │   └── SupplierForm
│   │   │   │   ├── SupplierEditPage
│   │   │   │   │   └── SupplierForm (edit mode)
│   │   │   │   ├── CompanySetupPage
│   │   │   │   │   └── CompanySetupForm
│   │   │   │   ├── UsersPage (admin only)
│   │   │   │   │   └── UserList (DataTable)
│   │   │   │   ├── UserAddPage (admin only)
│   │   │   │   │   └── UserForm
│   │   │   │   └── UserEditPage (admin only)
│   │   │   │       └── UserForm (edit mode)
│   │   │   └── [Delete operations use ConfirmDialog inline, not separate pages]
│   │   └── NotFoundPage
│   │   └── UnauthorizedPage
└── SharedComponents
    ├── DataTable (reusable — replaces 5x duplicated DataGrid setup [TDD-D3])
    ├── Button, Input, Select, Modal, Card, ConfirmDialog
    ├── ErrorBoundary, ErrorMessage, Spinner, Skeleton, Toast
    └── Header, Sidebar, AppLayout
```

[Source: READ-L4, Rules-coding-standards/react-components.md]

### 4.2 Component Specification Table

| Component Name | Type | Props Interface | Responsibilities | Source Mapping |
|---|---|---|---|---|
| `App` | Layout | — | Mount providers (QueryClient, Router) | — |
| `RootLayout` | Layout | — | Global error boundary, Suspense wrapper, Outlet | — |
| `AuthLayout` | Layout | — | Public route wrapper (redirect if already authenticated) | — |
| `ProtectedLayout` | Layout | — | Auth guard — redirect to /login if unauthenticated | [Source: Rules-architecture-standards/routing.md] |
| `AppLayout` | Layout | — | Sidebar + Header + page outlet | READ-L4-SCR-03 |
| `Header` | Layout | — | Company name display, user menu, logout | READ-L4-SCR-03 |
| `Sidebar` | Layout | — | Navigation links to all feature routes | READ-L4-SCR-03 |
| `LoginPage` | Page | — | Thin orchestrator: renders LoginForm | READ-L4-SCR-02 (redesigned) |
| `LoginForm` | Feature | `LoginFormProps` | Username/password form, calls useLogin mutation | READ-L4-SCR-02 |
| `DashboardPage` | Page | — | Company info display, quick action buttons to features | READ-L4-SCR-03 |
| `CompanyInfo` | Feature | `CompanyInfoProps` | Display company name, registration, tax, currency | READ-L4-SCR-03 |
| `QuickActions` | Feature | — | Navigation buttons: Add Item, Add Supplier, Company Details | READ-L4-SCR-03 |
| `InventoryPage` | Page | — | Search + paginated inventory list with delete action | READ-L4-SCR-03 (inventory tab), SCR-09, SCR-10 |
| `InventorySearch` | Feature | `InventorySearchProps` | Search input with debounce; filter by code or name | READ-L4-SCR-09, SCR-10 |
| `InventoryList` | Feature | `InventoryListProps` | DataTable with inventory columns; edit/delete row actions | READ-L4-SCR-03, SCR-09, SCR-10 |
| `InventoryForm` | Feature | `InventoryFormProps` | Add/edit form with supplier dropdown, auto-generated item ID | READ-L4-SCR-08, SCR-09 |
| `InventoryDeleteDialog` | Feature | `InventoryDeleteDialogProps` | Confirmation dialog before delete (RULE-7) | READ-L4-SCR-10 |
| `InventoryAddPage` | Page | — | Thin orchestrator: renders InventoryForm in create mode | READ-L4-SCR-08 |
| `InventoryEditPage` | Page | — | Thin orchestrator: loads item by ID, renders InventoryForm in edit mode | READ-L4-SCR-09 |
| `SuppliersPage` | Page | — | Search + paginated supplier list with delete action | READ-L4-SCR-03 (supplier tab), SCR-12, SCR-13 |
| `SupplierSearch` | Feature | `SupplierSearchProps` | Search input with debounce; filter by company name | READ-L4-SCR-12, SCR-13 |
| `SupplierList` | Feature | `SupplierListProps` | DataTable with supplier columns; edit/delete row actions | READ-L4-SCR-03, SCR-12, SCR-13 |
| `SupplierForm` | Feature | `SupplierFormProps` | Add/edit form with auto-generated company ID | READ-L4-SCR-11, SCR-12 |
| `SupplierDeleteDialog` | Feature | `SupplierDeleteDialogProps` | Confirmation dialog before delete (RULE-7) | READ-L4-SCR-13 |
| `SupplierAddPage` | Page | — | Thin orchestrator: renders SupplierForm in create mode | READ-L4-SCR-11 |
| `SupplierEditPage` | Page | — | Thin orchestrator: loads supplier by ID, renders SupplierForm in edit mode | READ-L4-SCR-12 |
| `CompanySetupPage` | Page | — | Thin orchestrator: renders CompanySetupForm | READ-L4-SCR-04 |
| `CompanySetupForm` | Feature | `CompanySetupFormProps` | Company details form with auto-generated DB name, currency dropdown | READ-L4-SCR-04 |
| `UsersPage` | Page | — | User list with add/edit/delete actions (admin only) | READ-L4-SCR-05, SCR-06, SCR-07 |
| `UserList` | Feature | `UserListProps` | DataTable with user columns; edit/delete actions | READ-L4-SCR-05 |
| `UserForm` | Feature | `UserFormProps` | Add/edit user form with role selection | READ-L4-SCR-05, SCR-06 |
| `UserDeleteDialog` | Feature | `UserDeleteDialogProps` | Confirmation dialog before user delete | READ-L4-SCR-07 |
| `UserAddPage` | Page | — | Thin orchestrator: renders UserForm in create mode | READ-L4-SCR-05 |
| `UserEditPage` | Page | — | Thin orchestrator: renders UserForm in edit mode | READ-L4-SCR-06 |
| `DataTable` | Shared | `DataTableProps<T>` | Generic sortable table with configurable columns and row actions — replaces 5x duplicated DataGrid [TDD-D3] | READ-L4-SCR-03, SCR-09, SCR-10, SCR-12, SCR-13 |
| `ConfirmDialog` | Shared | `ConfirmDialogProps` | Modal confirmation with message, confirm/cancel buttons (RULE-7) | READ-L3-RULE-7 |
| `ErrorBoundary` | Shared | `ErrorBoundaryProps` | Class component; catches render errors; reports to logger | [Source: Rules-coding-standards/error-handling.md] |
| `ErrorMessage` | Shared | `ErrorMessageProps` | User-friendly error display with retry action | [Source: Rules-coding-standards/error-handling.md] |
| `Toast` | Shared | `ToastProps` | Success/error/info notification (replaces MsgBox) | — |

### 4.3 Business Rule Implementations

| Rule ID | Business Rule | Target Implementation |
|---|---|---|
| RULE-1 | Generate Supplier Identifier: "SLite_" + first word of company name [Source: READ-L3] | `generateSupplierId(companyName: string)` utility in `src/features/suppliers/utils.ts`; called on `companyName` field `onChange` via `useWatch()` in SupplierForm; auto-populates read-only ID field |
| RULE-2 | Generate Inventory Item Identifier: supplierPrefix + "_" + productPrefix [Source: READ-L3] | `generateItemId(productName: string, supplierName: string)` utility in `src/features/inventory/utils.ts`; called on `productName` field `onChange` via `useWatch()` in InventoryForm; auto-populates read-only ID field |
| RULE-3 | Generate Company Database Name: "SLite_" + first word of company name [Source: READ-L3] | `generateCompanyId(companyName: string)` utility in `src/features/company/types.ts`; called on `companyName` field `onChange` in CompanySetupForm; auto-populates read-only ID field |
| RULE-4 | Populate Supplier Details on Selection: query supplier and auto-fill address, telephone [Source: READ-L3] | `useSupplierDetails(supplierId)` hook with `enabled: !!supplierId` in InventoryForm; on supplier dropdown change, auto-populates read-only address and telephone fields via TanStack Query |
| RULE-5 | First-Run Company Setup Required: if no company record, force setup [Source: READ-L3] | `useCompany()` hook on DashboardPage; if query returns empty, redirect to `/company/setup` via `useNavigate()`. Also checked in AppLayout — if no company exists, show setup prompt banner. |
| RULE-6 | Database Auto-Initialisation [Source: READ-L3] | **Intentionally dropped** — server-side responsibility. Database schema managed by server migrations. Client has no direct database access. |
| RULE-7 | Confirm Before Delete: show confirmation dialog with record identifier [Source: READ-L3] | `ConfirmDialog` shared component rendered inline in list pages; triggered on delete button click; passes `onConfirm` callback to `useDeleteInventory()` or `useDeleteSupplier()` mutation |
| RULE-8 | Search by Partial Match: LIKE pattern search on code/name [Source: READ-L3] | `useDebounce(searchTerm, 300)` hook feeds into TanStack Query key; API service sends `?q=searchTerm&filterBy=code|name`; server handles LIKE pattern matching |
| RULE-9 | Clear Form After Successful Insert: show success, reset fields [Source: READ-L3] | In `useCreateInventory()` / `useCreateSupplier()` `onSuccess`: call `toast.success('Item added')`, then `form.reset()` via React Hook Form. Optionally navigate back to list. |
| RULE-10 | Refresh Parent Grid After Child Form Action [Source: READ-L3] | TanStack Query cache invalidation: `useCreateInventory()` `onSuccess` calls `queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() })`. List page auto-refetches. No manual refresh needed. |

### 4.4 Design Patterns Applied

| Pattern | Applied Where | Justification |
|---|---|---|
| Composition over Configuration | All feature components; DataTable accepts columns + renderItem; InventoryPage composes Search + List + DeleteDialog | Avoids God components with massive config props [Source: Rules-coding-standards/react-components.md] |
| Feature-first module organization | `src/features/inventory/`, `suppliers/`, `company/`, `users/`, `auth/`, `dashboard/` | Each feature self-contained with components, hooks, services, types [Source: Rules-architecture-standards/project-structure.md]. Prevents layer-first anti-pattern [Source: Rules-anti-patterns/architecture-anti-patterns.md §1] |
| Custom hooks for data logic separation | `useInventoryItems()`, `useCreateSupplier()`, `useLogin()` | Extracts data fetching and mutation logic from components; components only handle rendering [Source: Rules-coding-standards/hooks.md]. Prevents God components [Source: Rules-anti-patterns/react-anti-patterns.md §2] |
| Query key factory | `inventoryKeys.all`, `inventoryKeys.list(filters)`, `inventoryKeys.detail(id)` | Structured, composable query keys for TanStack Query invalidation [Source: Rules-architecture-standards/data-fetching.md] |
| Barrel exports for module boundaries | Each feature `index.ts` exports only public API | Prevents cross-feature internal imports [Source: Rules-anti-patterns/architecture-anti-patterns.md §3] |
| Thin page components | Pages are orchestrators that compose feature components | Prevents monolithic page components [Source: Rules-anti-patterns/architecture-anti-patterns.md §5] |
| Zod schema validation at boundaries | All forms (client) and all API responses (service layer) | Runtime type safety at system boundaries [Source: Rules-coding-standards/typescript.md] |

[Verified: No pattern conflicts with Rules-anti-patterns/]

### 4.5 State Management Strategy

| Feature Module | State Type | Managed By | Rationale |
|---|---|---|---|
| `auth` | Global app state (user session, token) | Zustand (`authStore`) | Auth state needed across entire app; not server-fetched data [Source: Rules-coding-standards/state-management.md] |
| `inventory` | Server state (item list, item details) | TanStack Query | Fetched from API; needs caching, dedup, background refresh [Source: Rules-coding-standards/state-management.md] |
| `inventory` | Form state (add/edit form) | React Hook Form | Form-local state; not needed outside the form [Source: Rules-coding-standards/state-management.md] |
| `inventory` | URL state (search filters, page) | React Router search params | Shareable, bookmarkable filter state [Source: Rules-coding-standards/state-management.md] |
| `suppliers` | Server state (supplier list, details) | TanStack Query | Same rationale as inventory [Source: Rules-coding-standards/state-management.md] |
| `suppliers` | Form state | React Hook Form | Form-local [Source: Rules-coding-standards/state-management.md] |
| `suppliers` | URL state (search, page) | React Router search params | Shareable filters [Source: Rules-coding-standards/state-management.md] |
| `company` | Server state (company profile) | TanStack Query | Fetched once; long staleTime since rarely changes [Source: Rules-coding-standards/state-management.md] |
| `company` | Form state | React Hook Form | Form-local [Source: Rules-coding-standards/state-management.md] |
| `users` | Server state (user list) | TanStack Query | Admin-only; fetched from API [Source: Rules-coding-standards/state-management.md] |
| `users` | Form state | React Hook Form | Form-local [Source: Rules-coding-standards/state-management.md] |
| `dashboard` | Server state (company info) | TanStack Query | Read-only display of company data [Source: Rules-coding-standards/state-management.md] |
| Notifications (toasts) | Local UI state | Component-local `useState` | Ephemeral; no persistence needed [Source: Rules-coding-standards/state-management.md] |

---

## 5. Routing & Interaction Model (L4)

### 5.1 Route Definitions

| Route Path | Component | Protection | Source Screen |
|---|---|---|---|
| `/login` | `LoginPage` | Public (redirect if authenticated) | SCR-02 (redesigned) [Source: READ-L4] |
| `/` | Redirect → `/dashboard` | Auth-Required | — |
| `/dashboard` | `DashboardPage` | Auth-Required | SCR-03 [Source: READ-L4] |
| `/inventory` | `InventoryPage` | Auth-Required | SCR-03 (inventory tab), SCR-09, SCR-10 [Source: READ-L4] |
| `/inventory/add` | `InventoryAddPage` | Auth-Required | SCR-08 [Source: READ-L4] |
| `/inventory/:id/edit` | `InventoryEditPage` | Auth-Required | SCR-09 [Source: READ-L4] |
| `/suppliers` | `SuppliersPage` | Auth-Required | SCR-03 (supplier tab), SCR-12, SCR-13 [Source: READ-L4] |
| `/suppliers/add` | `SupplierAddPage` | Auth-Required | SCR-11 [Source: READ-L4] |
| `/suppliers/:id/edit` | `SupplierEditPage` | Auth-Required | SCR-12 [Source: READ-L4] |
| `/company/setup` | `CompanySetupPage` | Auth-Required | SCR-04 [Source: READ-L4] |
| `/users` | `UsersPage` | Auth-Required + Role:admin | SCR-05, SCR-06, SCR-07 [Source: READ-L4] |
| `/users/add` | `UserAddPage` | Auth-Required + Role:admin | SCR-05 [Source: READ-L4] |
| `/users/:id/edit` | `UserEditPage` | Auth-Required + Role:admin | SCR-06 (completing stub) [Source: READ-L4] |
| `/unauthorized` | `UnauthorizedPage` | Public | — |
| `*` | `NotFoundPage` | Public | — |

### 5.2 Route Configuration

```typescript
// src/app/router.tsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RootLayout } from '@/components/layout/RootLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { ProtectedLayout } from '@/components/layout/ProtectedLayout';
import { AppLayout } from '@/components/layout/AppLayout';
import { RoleGuard } from '@/components/layout/RoleGuard';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      // Public routes
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', lazy: () => import('@/pages/LoginPage') },
        ],
      },
      // Protected routes
      {
        element: <ProtectedLayout />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <Navigate to="/dashboard" replace /> },
              { path: '/dashboard', lazy: () => import('@/pages/DashboardPage') },
              { path: '/inventory', lazy: () => import('@/pages/InventoryPage') },
              { path: '/inventory/add', lazy: () => import('@/pages/InventoryAddPage') },
              { path: '/inventory/:id/edit', lazy: () => import('@/pages/InventoryEditPage') },
              { path: '/suppliers', lazy: () => import('@/pages/SuppliersPage') },
              { path: '/suppliers/add', lazy: () => import('@/pages/SupplierAddPage') },
              { path: '/suppliers/:id/edit', lazy: () => import('@/pages/SupplierEditPage') },
              { path: '/company/setup', lazy: () => import('@/pages/CompanySetupPage') },
              {
                element: <RoleGuard allowedRoles={['admin']} />,
                children: [
                  { path: '/users', lazy: () => import('@/pages/UsersPage') },
                  { path: '/users/add', lazy: () => import('@/pages/UserAddPage') },
                  { path: '/users/:id/edit', lazy: () => import('@/pages/UserEditPage') },
                ],
              },
            ],
          },
        ],
      },
      // Public fallbacks
      { path: '/unauthorized', lazy: () => import('@/pages/UnauthorizedPage') },
      { path: '*', lazy: () => import('@/pages/NotFoundPage') },
    ],
  },
]);
```

[Source: Rules-architecture-standards/routing.md]

### 5.3 Navigation Graph

```mermaid
flowchart LR
    Login["/login (SCR-02)"] -->|auth success| Dashboard
    Dashboard["/dashboard (SCR-03)"] --> Inventory["/inventory"]
    Dashboard --> Suppliers["/suppliers"]
    Dashboard --> CompanySetup["/company/setup (SCR-04)"]
    Dashboard --> Users["/users (admin)"]

    Inventory --> InventoryAdd["/inventory/add (SCR-08)"]
    Inventory --> InventoryEdit["/inventory/:id/edit (SCR-09)"]
    Inventory -->|delete inline| Inventory
    InventoryAdd -->|save/cancel| Inventory
    InventoryEdit -->|save/cancel| Inventory

    Suppliers --> SupplierAdd["/suppliers/add (SCR-11)"]
    Suppliers --> SupplierEdit["/suppliers/:id/edit (SCR-12)"]
    Suppliers -->|delete inline (SCR-13)| Suppliers
    SupplierAdd -->|save/cancel| Suppliers
    SupplierEdit -->|save/cancel| Suppliers

    CompanySetup -->|save| Dashboard

    Users --> UserAdd["/users/add (SCR-05)"]
    Users --> UserEdit["/users/:id/edit (SCR-06)"]
    Users -->|delete inline (SCR-07)| Users
    UserAdd -->|save/cancel| Users
    UserEdit -->|save/cancel| Users
```

[Source: READ-L4 navigation rules]

### 5.4 Error Boundary Placement

| Boundary Level | Component | Handles |
|---|---|---|
| Application | `ErrorBoundary` in `RootLayout` | Unrecoverable render errors — full-page fallback with "Something went wrong" and reload button |
| Feature | `ErrorBoundary` wrapping each feature route in `AppLayout` | Data fetch failures within a feature; shows error message with retry; other features remain functional |
| Component | Inline error handling via TanStack Query `error` state | Per-query errors shown via `ErrorMessage` component with retry action |

[Source: Rules-coding-standards/error-handling.md]

### 5.5 Loading & Async Strategy

- **Route-level:** `Suspense` wrapping `<Outlet />` in `RootLayout` with `<PageSkeleton />` fallback. All page components are lazy-loaded. [Source: Rules-architecture-standards/routing.md]
- **Data-level:** TanStack Query `isLoading` → render `<Skeleton />` component matching the layout of the expected content. [Source: Rules-architecture-standards/performance.md]
- **Mutation-level:** `useMutation` `isPending` → disable submit button and show spinner. [Source: Rules-coding-standards/state-management.md]
- **Search-level:** `useDebounce(300ms)` prevents excessive API calls during typing; `placeholderData: keepPreviousData` prevents flash during filter changes. [Source: Rules-architecture-standards/data-fetching.md]

---

## 6. Service & API Layer Design (L5)

### 6.1 Service Module Catalogue

| Service Module | READ Operations Covered | Responsibilities |
|---|---|---|
| `authApi` | (New — completing non-functional auth) | Login, logout, token refresh [Source: READ-L6] |
| `companyApi` | OP-02, OP-05 | Load company info, save company details [Source: READ-L5] |
| `inventoryApi` | OP-03, OP-07, OP-08, OP-09, OP-10 | List inventory, create item, search by code, search by name, delete item [Source: READ-L5] |
| `supplierApi` | OP-04, OP-11, OP-12, OP-13, OP-14 | List suppliers, create supplier, search by name, delete supplier, load supplier details [Source: READ-L5] |
| `userApi` | OP-06, (New: update, delete, list) | Create user, update user, delete user, list users [Source: READ-L5, completing SCR-06/SCR-07 stubs] |

Note: OP-01 (InitialiseDatabase) is server-side only — not a client API call. [Source: READ-L5-OP-01]

### 6.2 API Endpoint Definitions

| Method | Endpoint | Request Type | Response Type | READ Operation |
|---|---|---|---|---|
| POST | `/auth/login` | `LoginRequest` | `LoginResponse` | New (completing SCR-02) |
| POST | `/auth/refresh` | — (cookie) | `{ accessToken: string }` | New |
| POST | `/auth/logout` | — | — | New |
| GET | `/company` | — | `Company` | OP-02 |
| POST | `/company` | `SaveCompanyRequest` | `Company` | OP-05 |
| GET | `/inventory` | `InventorySearchParams` (query) | `PaginatedResponse<InventoryItem>` | OP-03, OP-08, OP-09 |
| GET | `/inventory/:id` | — | `InventoryItem` | (detail view) |
| POST | `/inventory` | `CreateInventoryRequest` | `InventoryItem` | OP-07 |
| PATCH | `/inventory/:id` | `UpdateInventoryRequest` | `InventoryItem` | (completing update) |
| DELETE | `/inventory/:id` | — | — (204) | OP-10 |
| GET | `/suppliers` | `SupplierSearchParams` (query) | `PaginatedResponse<Supplier>` | OP-04, OP-12 |
| GET | `/suppliers/:id` | — | `Supplier` | OP-14 |
| POST | `/suppliers` | `CreateSupplierRequest` | `Supplier` | OP-11 |
| PATCH | `/suppliers/:id` | `UpdateSupplierRequest` | `Supplier` | (completing update) |
| DELETE | `/suppliers/:id` | — | — (204) | OP-13 |
| GET | `/users` | — | `User[]` | (New — admin) |
| GET | `/users/:id` | — | `User` | (New — admin) |
| POST | `/users` | `CreateUserRequest` | `User` | OP-06 |
| PATCH | `/users/:id` | `UpdateUserRequest` | `User` | (completing SCR-06) |
| DELETE | `/users/:id` | — | — (204) | (completing SCR-07) |

### 6.3 Service Implementation Patterns

```typescript
// src/features/inventory/services/inventoryApi.ts
// Covers READ-L5 OP-03, OP-07, OP-08, OP-09, OP-10
// Per Rules-architecture-standards/data-fetching.md

import { api } from '@/lib/api/client';
import { InventoryItemSchema, InventoryListSchema } from '../types';
import type { InventoryItem, CreateInventoryRequest, UpdateInventoryRequest, InventorySearchParams } from '../types';
import type { PaginatedResponse } from '@/types/api';

export const inventoryApi = {
  list: async (params?: InventorySearchParams): Promise<PaginatedResponse<InventoryItem>> => {
    const data = await api.get('/inventory', { params });
    return InventoryListSchema.parse(data); // Zod validation at boundary
  },

  getById: async (id: string): Promise<InventoryItem> => {
    const data = await api.get(`/inventory/${id}`);
    return InventoryItemSchema.parse(data);
  },

  create: async (input: CreateInventoryRequest): Promise<InventoryItem> => {
    const data = await api.post('/inventory', input);
    return InventoryItemSchema.parse(data);
  },

  update: async (id: string, input: UpdateInventoryRequest): Promise<InventoryItem> => {
    const data = await api.patch(`/inventory/${id}`, input);
    return InventoryItemSchema.parse(data);
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/inventory/${id}`);
  },
};
```

```typescript
// src/features/inventory/hooks/useInventoryItems.ts
// Per Rules-architecture-standards/data-fetching.md

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { inventoryApi } from '../services/inventoryApi';
import { inventoryKeys } from './queryKeys';
import type { InventorySearchParams, CreateInventoryRequest, UpdateInventoryRequest } from '../types';

export function useInventoryItems(params: InventorySearchParams) {
  return useQuery({
    queryKey: inventoryKeys.list(params),
    queryFn: () => inventoryApi.list(params),
    staleTime: 60 * 1000, // 1 minute
    placeholderData: keepPreviousData,
  });
}

export function useInventoryItem(id: string) {
  return useQuery({
    queryKey: inventoryKeys.detail(id),
    queryFn: () => inventoryApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateInventory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: inventoryApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
  });
}

export function useDeleteInventory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: inventoryApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: inventoryKeys.lists() });
    },
  });
}
```

Supplier, company, user, and auth services follow the same pattern. [Source: Rules-architecture-standards/data-fetching.md]

### 6.4 API Error Handling & Caching Strategy

| Resource | Cache Duration (staleTime) | Invalidation Trigger | Error Fallback |
|---|---|---|---|
| Inventory list | 1 minute | On create/update/delete inventory item | Show `ErrorMessage` with retry; keep previous data during refetch |
| Inventory detail | 5 minutes | On update for this ID | Show error message; allow retry |
| Supplier list | 1 minute | On create/update/delete supplier | Same as inventory list |
| Supplier detail | 5 minutes | On update for this ID; also when selected in inventory form (OP-14) | Show error; allow retry |
| Company profile | 30 minutes | On save company details (OP-05) | Show error banner with retry |
| User list | 1 minute | On create/update/delete user | Same as inventory list |
| Auth session | In-memory (Zustand) | On login, logout, token refresh | Redirect to /login on 401 |

Global error handling via QueryClient `onError`: 401 errors trigger `authStore.logout()`. [Source: Rules-architecture-standards/data-fetching.md, Rules-coding-standards/error-handling.md]

---

## 7. Security & Access Control (L6)

### 7.1 Authentication Flow

Addresses TDD-D9 (plaintext passwords, non-functional auth) per Rules-architecture-standards/security.md:

```typescript
// src/features/auth/services/authApi.ts
// Addresses TDD-D9 (non-functional auth → full JWT flow)
// Per Rules-architecture-standards/security.md

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    // 1. POST credentials to auth endpoint (server hashes and verifies — TDD-D9 mitigation)
    const data = await api.post('/auth/login', credentials);
    const response = LoginResponseSchema.parse(data);

    // 2. Store access token in-memory (Zustand) — NEVER localStorage [Source: Rules-architecture-standards/security.md]
    useAuthStore.getState().setToken(response.accessToken);

    // 3. Refresh token handled via httpOnly cookie (set by server)
    return response;
  },

  refresh: async (): Promise<string> => {
    // Refresh token sent automatically via httpOnly cookie
    const data = await api.post('/auth/refresh');
    const { accessToken } = RefreshResponseSchema.parse(data);
    useAuthStore.getState().setToken(accessToken);
    return accessToken;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
    useAuthStore.getState().logout();
  },
};
```

**Flow summary:**
1. **Login:** User submits username + password → server verifies against bcrypt hash → returns JWT access token + sets httpOnly refresh token cookie
2. **Token storage:** Access token stored in Zustand (in-memory only). Never in localStorage or sessionStorage. [Source: Rules-architecture-standards/security.md]
3. **Auto-refresh:** API client interceptor catches 401 errors → calls refresh endpoint → retries original request with new token. Concurrent refresh requests are deduplicated.
4. **Session expiry:** Access tokens are short-lived (15 min). Refresh tokens expire after 7 days.
5. **Logout:** Calls `/auth/logout` → clears Zustand state → redirects to `/login`.
6. **Password hashing:** Server-side only — bcrypt with unique salt per user. Client never handles password hashes. [TDD-D9 mitigation]

### 7.2 Role & Permission Matrix

Derived from READ-L6 role definitions. Source had single implied role with ALLOW ALL. Target implements proper RBAC:

| Permission | admin | editor | viewer |
|---|---|---|---|
| `inventory:read` | ✓ | ✓ | ✓ |
| `inventory:create` | ✓ | ✓ | ✗ |
| `inventory:update` | ✓ | ✓ | ✗ |
| `inventory:delete` | ✓ | ✗ | ✗ |
| `suppliers:read` | ✓ | ✓ | ✓ |
| `suppliers:create` | ✓ | ✓ | ✗ |
| `suppliers:update` | ✓ | ✓ | ✗ |
| `suppliers:delete` | ✓ | ✗ | ✗ |
| `company:read` | ✓ | ✓ | ✓ |
| `company:update` | ✓ | ✗ | ✗ |
| `users:read` | ✓ | ✗ | ✗ |
| `users:create` | ✓ | ✗ | ✗ |
| `users:update` | ✓ | ✗ | ✗ |
| `users:delete` | ✓ | ✗ | ✗ |

[Source: READ-L6 — expanded from single implied role to three-tier RBAC per Rules-architecture-standards/security.md]

### 7.3 Route & Component Guards

```typescript
// src/components/layout/ProtectedLayout.tsx
// Per Rules-architecture-standards/security.md, Rules-architecture-standards/routing.md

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

```typescript
// src/components/layout/RoleGuard.tsx

import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types/common';

interface RoleGuardProps {
  allowedRoles: UserRole[];
}

export function RoleGuard({ allowedRoles }: RoleGuardProps) {
  const user = useAuthStore(state => state.user);

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
```

```typescript
// src/lib/auth/permissions.ts
// Per Rules-architecture-standards/security.md

type Permission =
  | 'inventory:read' | 'inventory:create' | 'inventory:update' | 'inventory:delete'
  | 'suppliers:read' | 'suppliers:create' | 'suppliers:update' | 'suppliers:delete'
  | 'company:read' | 'company:update'
  | 'users:read' | 'users:create' | 'users:update' | 'users:delete';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'inventory:read', 'inventory:create', 'inventory:update', 'inventory:delete',
    'suppliers:read', 'suppliers:create', 'suppliers:update', 'suppliers:delete',
    'company:read', 'company:update',
    'users:read', 'users:create', 'users:update', 'users:delete',
  ],
  editor: [
    'inventory:read', 'inventory:create', 'inventory:update',
    'suppliers:read', 'suppliers:create', 'suppliers:update',
    'company:read',
  ],
  viewer: [
    'inventory:read', 'suppliers:read', 'company:read',
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
```

**Important:** Client-side RBAC is UX only — server must enforce all authorization independently. [Source: Rules-anti-patterns/architecture-anti-patterns.md §15]

### 7.4 Security Mitigations for TDD Items

| TDD ID | Finding | Severity | Target Mitigation |
|---|---|---|---|
| TDD-D9 (SQL injection) | 9 SQL injection points via string concatenation | Critical | Eliminated by architecture: client sends typed JSON to REST API; server uses parameterized queries. All client input validated with Zod schemas. No SQL exists in client code. [Source: Rules-architecture-standards/security.md] |
| TDD-D9 (plaintext passwords) | Passwords stored as plaintext NCHAR | Critical | Server-side bcrypt hashing with unique salt. Password field never returned in API responses. Client stores only JWT tokens, never passwords. [Source: Rules-architecture-standards/security.md] |
| TDD-D9 (no authentication) | Login form is non-functional stub | Critical | Full JWT authentication flow: login form → credential verification → token issuance → ProtectedLayout guard → auto-refresh → logout. [Source: Rules-architecture-standards/security.md] |
| TDD-D9 (no authorization) | All operations available without permission checks | Critical | Three-tier RBAC (admin/editor/viewer) with route guards and permission-gated UI components. Server enforces all permissions independently. [Source: Rules-architecture-standards/security.md] |
| TDD-D9 (no input validation) | Zero input validation on any form | Critical | Every form validates with Zod schema via React Hook Form resolver. Every API response validated with Zod at service layer. [Source: Rules-architecture-standards/security.md] |
| TDD-D8 (silent exceptions) | 12+ empty catch blocks | Critical | Typed `ApiError` class with classification methods; global QueryClient error handler; feature-level error boundaries; structured logger. [Source: Rules-coding-standards/error-handling.md] |
| TDD-D13 (hardcoded config) | Connection string hardcoded in 8 files | High | Single `.env` file with `VITE_` prefixed variables; Zod-validated at startup; committed `.env.example` only. [Source: Rules-architecture-standards/ci-cd.md] |

### 7.5 Input Validation Strategy

| Form | Validation Schema | Rules Applied |
|---|---|---|
| LoginForm | `LoginSchema` | Username required, password required [Source: INVARIANT-12] |
| InventoryForm | `InventorySchema` | Code required (INVARIANT-2), supplier required (INVARIANT-3), quantity >= 0 (DQ-4), price >= 0 (DQ-1), tax >= 0 (DQ-2) [Source: READ-L3] |
| SupplierForm | `SupplierSchema` | Company name required (INVARIANT-5), registration required, address required, telephone required, cashFlow >= 0 (DQ-3) [Source: READ-L3] |
| CompanySetupForm | `CompanySchema` | All fields required (INVARIANT-9), tax 0-100 (DQ-6), currency must be RM or USD [Source: READ-L3] |
| UserForm | `UserSchema` | Username min 3 chars, password min 8 chars (TDD-D9), passwords must match, role required [Source: INVARIANT-11, INVARIANT-12, TDD-D9] |

Validation runs client-side (React Hook Form + Zod) and server-side (API validates all input). [Source: Rules-architecture-standards/security.md]

---

## 8. Test Specification (L7)

### 8.1 Unit Test Specifications

#### InventoryForm

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-1 | Renders all inventory form fields | Form mounted | — | Code, product name, supplier dropdown, quantity, price, tax fields visible |
| UT-2 | Auto-generates item ID on product name input (RULE-2) | Supplier "Acme Corp" selected | User types "Widget" in product name | Item ID field shows "Acme_Widget" |
| UT-3 | Validates required fields on submit | All fields empty | User clicks submit | Error messages for code, product name, supplier shown |
| UT-4 | Rejects negative quantity | Quantity field present | User enters -5 | Validation error "Quantity must be 0 or greater" |
| UT-5 | Populates supplier details on selection (RULE-4) | Supplier "Acme Corp" exists | User selects Acme Corp from dropdown | Address and telephone auto-populated |
| UT-6 | Clears form after successful save (RULE-9) | All valid fields entered | Save succeeds | Form fields reset; success toast shown |

#### SupplierForm

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-7 | Auto-generates company ID on name input (RULE-1) | Form mounted | User types "Global Ltd" | Company ID shows "SLite_Global" |
| UT-8 | Validates required fields | All fields empty | User clicks submit | Error messages for all required fields |
| UT-9 | Accepts valid supplier data | All fields valid | User clicks submit | Create mutation called with correct data |

#### CompanySetupForm

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-10 | Auto-generates DB name on company name input (RULE-3) | Form mounted | User types "Acme Corp" | DB name shows "SLite_Acme" |
| UT-11 | Validates tax rate range | Tax field present | User enters 150 | Error "Tax rate must be between 0 and 100" |
| UT-12 | Restricts currency to valid values | Currency dropdown present | — | Only RM and USD options available |

#### LoginForm

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-13 | Validates required username and password | Both fields empty | User clicks submit | Error messages shown |
| UT-14 | Calls login mutation on valid submit | Valid credentials entered | User clicks submit | `authApi.login()` called |
| UT-15 | Shows error on invalid credentials | Invalid credentials | Server returns 401 | Error message "Invalid username or password" shown |

#### useInventoryItems hook

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-16 | Returns loading then data | API returns inventory list | Hook called with no filters | `isLoading` then `data` populated |
| UT-17 | Passes search params to API | Search term provided | Hook called with `{ q: 'WID', filterBy: 'code' }` | API called with correct query params |
| UT-18 | Handles API error | API returns 500 | Hook called | `error` is `ApiError` instance |

#### useDeleteInventory hook

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-19 | Invalidates list cache on success | Item deleted successfully | Mutation completes | `inventoryKeys.lists()` invalidated |
| UT-20 | Propagates error on failure | API returns 404 | Mutation called with invalid ID | Error propagated to caller |

#### DataTable (shared)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-21 | Renders column headers | Columns config provided | Component mounted | All column headers visible |
| UT-22 | Renders rows with data | Data array provided | Component mounted | One row per data item |
| UT-23 | Shows empty state | Empty data array | Component mounted | "No records found" message |

#### ConfirmDialog

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-24 | Shows confirmation message (RULE-7) | Dialog open with item name | — | Message "Do you want to delete this item?: Widget" visible |
| UT-25 | Calls onConfirm when confirmed | Dialog open | User clicks "Confirm" | `onConfirm` callback called |
| UT-26 | Calls onCancel when cancelled | Dialog open | User clicks "Cancel" | `onCancel` callback called; no deletion |

#### Utility functions

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-27 | generateSupplierId with multi-word name (RULE-1) | — | `generateSupplierId("Global Ltd")` | Returns "SLite_Global" |
| UT-28 | generateSupplierId with single-word name | — | `generateSupplierId("Acme")` | Returns "SLite_Acme" |
| UT-29 | generateItemId with valid inputs (RULE-2) | — | `generateItemId("Widget Pro", "Acme Corp")` | Returns "Acme_Widget" |
| UT-30 | generateItemId with empty product name | — | `generateItemId("", "Acme")` | Returns empty or throws |

### 8.2 Integration Test Specifications

#### Dashboard (SCR-03)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-1 | Dashboard loads company info | User authenticated; company exists | Navigate to /dashboard | Company name and registration displayed |
| IT-2 | Dashboard redirects to company setup on first run (RULE-5) | User authenticated; no company record | Navigate to /dashboard | Redirect to /company/setup |

#### Inventory Page (SCR-03 tab, SCR-09, SCR-10)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-3 | Inventory list loads with data | 3 inventory items exist | Navigate to /inventory | DataTable shows 3 rows |
| IT-4 | Search by code filters results (RULE-8) | Items with codes "WID-001", "WID-002", "GAD-001" | Type "WID" in search | Only 2 items shown |
| IT-5 | Delete with confirmation (RULE-7) | Item "Widget" in list | Click delete → confirm dialog → confirm | Item removed; list refreshed (RULE-10) |
| IT-6 | Delete cancelled | Item in list | Click delete → confirm dialog → cancel | Item still in list |

#### Add Inventory (SCR-08)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-7 | Complete add inventory flow | Supplier "Acme" exists | Fill all fields, submit | Item created; success toast; form cleared (RULE-9); navigate to list |
| IT-8 | Validation prevents empty submission | Form empty | Click submit | Validation errors on all required fields |

#### Supplier Page (SCR-03 tab, SCR-12, SCR-13)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-9 | Supplier list loads | 2 suppliers exist | Navigate to /suppliers | DataTable shows 2 rows |
| IT-10 | Search by company name (RULE-8) | Suppliers "Acme Corp", "Global Ltd" | Type "Glob" in search | Only "Global Ltd" shown |
| IT-11 | Delete supplier with confirmation (RULE-7) | Supplier in list | Click delete → confirm | Supplier removed; list refreshed |

#### Add Supplier (SCR-11)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-12 | Complete add supplier flow | No suppliers exist | Fill all fields, submit | Supplier created; success toast |
| IT-13 | Company ID auto-generated (RULE-1) | Form open | Type "Global Ltd" as company name | ID field shows "SLite_Global" |

#### Company Setup (SCR-04)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-14 | Save company details | First run; no company | Fill form; submit | Company saved; redirect to dashboard |
| IT-15 | Validation rejects invalid tax | Form open | Enter tax rate 150 | Error shown; form not submitted |

#### User Management (SCR-05, SCR-06, SCR-07)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-16 | Admin can create user | Logged in as admin | Fill user form; submit | User created; success toast |
| IT-17 | Non-admin cannot access users page | Logged in as editor | Navigate to /users | Redirect to /unauthorized |

#### Login (SCR-02)

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-18 | Successful login flow | Valid credentials exist | Enter credentials; submit | Redirect to /dashboard; user in auth store |
| IT-19 | Failed login shows error | Invalid credentials | Enter wrong password; submit | Error message; stay on /login |

### 8.3 E2E Critical Path Specifications

#### J1 — First-Run Setup and Inventory Creation

```typescript
// e2e/inventory.spec.ts
// E2E: First-run setup then create inventory item
// Covers: SCR-02, SCR-03, SCR-04, SCR-11, SCR-08
// Per Rules-coding-standards/testing.md (Playwright)

import { test, expect } from '@playwright/test';

test('first-run: company setup then create supplier and inventory item', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.getByRole('textbox', { name: /username/i }).fill('admin');
  await page.getByRole('textbox', { name: /password/i }).fill('password123');
  await page.getByRole('button', { name: /sign in/i }).click();

  // Redirected to company setup (no company record)
  await expect(page).toHaveURL('/company/setup');

  // Fill company details
  await page.getByRole('textbox', { name: /company name/i }).fill('Test Corp');
  await page.getByRole('textbox', { name: /registration/i }).fill('REG-001');
  await page.getByRole('textbox', { name: /address/i }).fill('123 Main St');
  await page.getByRole('textbox', { name: /telephone/i }).fill('555-0100');
  await page.getByRole('spinbutton', { name: /tax/i }).fill('6');
  await page.getByRole('combobox', { name: /currency/i }).selectOption('RM');
  await page.getByRole('button', { name: /save/i }).click();

  // Redirected to dashboard
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByText('Test Corp')).toBeVisible();

  // Create supplier
  await page.getByRole('link', { name: /suppliers/i }).click();
  await page.getByRole('link', { name: /add supplier/i }).click();
  await page.getByRole('textbox', { name: /company name/i }).fill('Acme Corp');
  await page.getByRole('textbox', { name: /registration/i }).fill('ACM-001');
  await page.getByRole('textbox', { name: /address/i }).fill('456 Oak Ave');
  await page.getByRole('textbox', { name: /telephone/i }).fill('555-0200');
  await page.getByRole('spinbutton', { name: /cash flow/i }).fill('10000');
  await page.getByRole('button', { name: /save/i }).click();

  // Create inventory item
  await page.getByRole('link', { name: /inventory/i }).click();
  await page.getByRole('link', { name: /add item/i }).click();
  await page.getByRole('textbox', { name: /product name/i }).fill('Widget');
  await page.getByRole('combobox', { name: /supplier/i }).selectOption('Acme Corp');
  await page.getByRole('textbox', { name: /code/i }).fill('WID-001');
  await page.getByRole('spinbutton', { name: /quantity/i }).fill('100');
  await page.getByRole('spinbutton', { name: /unit price/i }).fill('25.50');
  await page.getByRole('spinbutton', { name: /tax/i }).fill('1.53');
  await page.getByRole('button', { name: /save/i }).click();

  // Verify item in list
  await page.getByRole('link', { name: /inventory/i }).click();
  await expect(page.getByText('Widget')).toBeVisible();
  await expect(page.getByText('WID-001')).toBeVisible();
});
```

#### J2 — Inventory Search and Delete

```typescript
// e2e/inventory.spec.ts
// E2E: Search inventory then delete item
// Covers: SCR-03, SCR-10

test('search and delete inventory item', async ({ page }) => {
  await page.goto('/inventory');

  // Search by code
  await page.getByRole('textbox', { name: /search/i }).fill('WID');
  await expect(page.getByRole('row')).toHaveCount(2); // header + 1 result

  // Delete with confirmation
  await page.getByRole('button', { name: /delete/i }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByText(/do you want to delete/i)).toBeVisible();
  await page.getByRole('button', { name: /confirm/i }).click();

  // Verify deleted
  await expect(page.getByText('WID-001')).not.toBeVisible();
});
```

#### J3 — Supplier CRUD Lifecycle

```typescript
// e2e/suppliers.spec.ts
// E2E: Create, search, and delete supplier
// Covers: SCR-11, SCR-12, SCR-13

test('supplier create, search, and delete lifecycle', async ({ page }) => {
  await page.goto('/suppliers');

  // Create
  await page.getByRole('link', { name: /add supplier/i }).click();
  await page.getByRole('textbox', { name: /company name/i }).fill('Global Ltd');
  await page.getByRole('textbox', { name: /registration/i }).fill('GLB-001');
  await page.getByRole('textbox', { name: /address/i }).fill('789 Elm Rd');
  await page.getByRole('textbox', { name: /telephone/i }).fill('555-0300');
  await page.getByRole('spinbutton', { name: /cash flow/i }).fill('5000');
  await page.getByRole('button', { name: /save/i }).click();

  // Verify in list
  await page.getByRole('link', { name: /suppliers/i }).click();
  await expect(page.getByText('Global Ltd')).toBeVisible();

  // Search
  await page.getByRole('textbox', { name: /search/i }).fill('Glob');
  await expect(page.getByText('Global Ltd')).toBeVisible();

  // Delete
  await page.getByRole('button', { name: /delete/i }).first().click();
  await page.getByRole('button', { name: /confirm/i }).click();
  await expect(page.getByText('Global Ltd')).not.toBeVisible();
});
```

#### J4 — User Account Creation

```typescript
// e2e/auth.spec.ts
// E2E: Admin creates user account
// Covers: SCR-05

test('admin creates new user account', async ({ page }) => {
  // Login as admin
  await page.goto('/login');
  await page.getByRole('textbox', { name: /username/i }).fill('admin');
  await page.getByRole('textbox', { name: /password/i }).fill('password123');
  await page.getByRole('button', { name: /sign in/i }).click();

  // Navigate to users
  await page.getByRole('link', { name: /users/i }).click();
  await page.getByRole('link', { name: /add user/i }).click();

  // Fill user form
  await page.getByRole('textbox', { name: /username/i }).fill('newuser');
  await page.getByLabel(/^password$/i).fill('SecurePass123');
  await page.getByLabel(/confirm password/i).fill('SecurePass123');
  await page.getByRole('combobox', { name: /role/i }).selectOption('editor');
  await page.getByRole('button', { name: /save/i }).click();

  // Verify in list
  await page.getByRole('link', { name: /users/i }).click();
  await expect(page.getByText('newuser')).toBeVisible();
});
```

### 8.4 Mock Data Factories

```typescript
// src/test/mocks/factories.ts
// Per Rules-coding-standards/testing.md

import type { InventoryItem, Supplier, Company, User, Sale, Employee } from '@/types/api';

export function createMockInventoryItem(overrides?: Partial<InventoryItem>): InventoryItem {
  return {
    id: 'Acme_Widget',
    code: 'WID-001',
    productName: 'Widget',
    supplierId: 'SLite_Acme',
    quantity: 100,
    unitPrice: 2550, // cents
    unitTax: 153,    // cents
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z',
    ...overrides,
  };
}

export function createMockSupplier(overrides?: Partial<Supplier>): Supplier {
  return {
    id: 'SLite_Acme',
    registration: 'ACM-001',
    companyName: 'Acme Corp',
    companyAddress: '123 Main St',
    companyTelephone: '555-0100',
    cashFlow: 1000000, // cents
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z',
    ...overrides,
  };
}

export function createMockCompany(overrides?: Partial<Company>): Company {
  return {
    id: 'SLite_Test',
    companyName: 'Test Corp',
    companyRegistration: 'REG-001',
    companyAddress: '456 Oak Ave',
    companyTelephone: '555-0200',
    taxRate: 0.06,
    currency: 'RM',
    ...overrides,
  };
}

export function createMockUser(overrides?: Partial<User>): User {
  return {
    id: 1,
    username: 'admin',
    role: 'admin',
    isActive: true,
    lastLoginAt: '2026-03-27T10:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-03-27T10:00:00Z',
    ...overrides,
  };
}

export function createMockEmployee(overrides?: Partial<Employee>): Employee {
  return {
    id: 'admin',
    contactNumber: '555-0001',
    address: '789 Elm Rd',
    role: 'admin',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

export function createMockSale(overrides?: Partial<Sale>): Sale {
  return {
    id: 1,
    date: '2026-03-27T14:30:00Z',
    inventoryItemId: 'Acme_Widget',
    quantitySold: 5,
    unitPriceAtSale: 2550,
    totalAmount: 12750,
    status: 'complete',
    ...overrides,
  };
}
```

### 8.5 Coverage Thresholds & CI Gate Requirements

Per Rules-coding-standards/testing.md and Rules-architecture-standards/ci-cd.md:

```json
{
  "coverage": {
    "lines": 80,
    "branches": 80,
    "functions": 80,
    "statements": 80
  }
}
```

**CI Pipeline Gates:**

| Gate | Requirement | Blocks Deploy? |
|---|---|---|
| Type-check | `tsc --noEmit` — zero errors | Yes |
| Lint | `eslint src/` — zero errors | Yes |
| Format check | `prettier --check src/` — zero violations | Yes |
| Unit tests | `vitest run` — all pass | Yes |
| Coverage | >= 80% lines, branches, functions, statements | Yes |
| Build | `vite build` — zero errors | Yes |
| Bundle size | Initial JS < 200 KB gzipped | Warning only |
| Security audit | `npm audit --audit-level=high` — no high/critical | Yes |
| E2E tests | `playwright test` — all critical paths pass | Yes |

[Source: Rules-architecture-standards/ci-cd.md, TDD-D6 (zero test coverage mitigation)]

---

## Appendix A — Validation Checklist

### A.1 Architecture & Structure

- [x] Folder structure matches Rules-architecture-standards/project-structure.md exactly
- [x] All source subsystems have corresponding target feature modules (Section 2.2): inventory, suppliers, company, users, auth, dashboard
- [x] Technology stack decisions documented with coding standards rules justification (Section 1.2)
- [x] Environment configuration strategy defined (Section 2.4)

### A.2 Data Model

- [x] One type definition per READ-L2 entity: Inventory, Supplier, Sales, MyCompany, Management, Security
- [x] All enums defined per rules naming conventions: UserRole, Currency, SaleStatus, InventoryFilterType
- [x] All API DTOs have separate Request and Response types (Section 3.3)
- [x] All form state types defined: InventoryFormValues, SupplierFormValues, CompanyFormValues, UserFormValues, LoginFormValues
- [x] All type definitions reference source entities in comments

### A.3 Component Design

- [x] Component hierarchy includes every active READ-L4 screen (Section 4.1)
- [x] Every component has: name, type, props, responsibilities, source mapping (Section 4.2)
- [x] Design patterns applied and justified (Section 4.4)
- [x] No prescribed pattern conflicts with Rules-anti-patterns/
- [x] State management strategy documented per feature (Section 4.5)

### A.4 Routing & Navigation

- [x] Every active READ-L4 screen has a route definition (Section 5.1)
- [x] All routes have protection level specified
- [x] Error boundary placement documented (Section 5.4)
- [x] Loading / async strategy defined (Section 5.5)

### A.5 Services & APIs

- [x] Every READ-L5 operation is covered by a service module (Section 6.1) — OP-01 excluded (server-side only)
- [x] All API error types defined (Section 6.4)
- [x] Caching strategy documented per resource (Section 6.4)

### A.6 Security

- [x] Authentication flow fully specified (Section 7.1) — addresses TDD-D9
- [x] All roles and permissions mapped to target guards (Section 7.2)
- [x] Every Critical/High TDD finding has a target mitigation (Section 7.4)
- [x] Input validation strategy defined for all forms (Section 7.5)

### A.7 Testing

- [x] Coverage targets match rules thresholds: 80% lines/branches/functions/statements (Section 8.5)
- [x] Test scenarios in Given/When/Then format for all major flows
- [x] Mock data factories defined with target-language types (Section 8.4)
- [x] CI gate configuration matches rules (Section 8.5)

### A.8 Cross-Document Traceability

- [x] Every READ entity → DD Section 3: Inventory, Supplier, Sales, MyCompany, Management, Security
- [x] Every READ rule (RULE-1 through RULE-10) → DD Section 4.3
- [x] Every READ screen (SCR-01 through SCR-14) → DD Sections 4.2 and 5.1 (stubs noted as dropped/completed)
- [x] Every READ operation (OP-01 through OP-14) → DD Section 6.1 (OP-01 noted as server-only)
- [x] Every Critical/High TDD item → DD Sections 1.3 and 7.4
- [x] Every technology choice → DD Section 1.2 or 2.6 with rules citation

---

> **Document End** — React / TypeScript Design Document v1.0 for Accounting-Basic. Generated from coding standards rules (.claude/rules/frontend/), READ, and TDD per the DD Generator skill.
