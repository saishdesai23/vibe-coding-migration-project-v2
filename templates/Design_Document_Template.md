# [System Name] — Design Document
### [Source Technology] → [Target Technology] Migration Blueprint

| Field | Detail |
|---|---|
| **Source Application** | [Source application name and technology stack] |
| **Target Platform** | [Target framework, language, and platform type] |
| **Version** | 1.0 |
| **Date** | [YYYY-MM-DD] |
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

[One-paragraph summary of what is being migrated/built and why.]

| Source Artifact | Count | Notes |
|---|---|---|
| [Source artifact type] | [Count] | [Notes — Source: READ-INVENTORY] |
| [Source artifact type] | [Count] | [Notes — Source: READ-INVENTORY] |
| Entities | [Count] | [List entity names — Source: READ-L2] |
| Business Rules | [Count] | RULE-1 through RULE-[N] [Source: READ-L3] |
| Screens | [Count] | SCR-01 through SCR-[N] [Source: READ-L4] |
| Service Operations | [Count] | OP-01 through OP-[N] [Source: READ-L5] |

### 1.2 Technology Stack Decision Table

| Technology | Choice | Version | Justification |
|---|---|---|---|
| Language | [Language] | [Version] | [Justification — Source: Rules-coding-standards/typescript.md] |
| UI Framework / Runtime | [Framework] | [Version] | [Justification — Source: Rules-coding-standards/react-components.md] |
| Routing | [Library] | [Version] | [Justification — Source: Rules-architecture-standards/routing.md] |
| State Management | [Library/Pattern] | [Version] | [Justification — Source: Rules-coding-standards/state-management.md] |
| Form Management | [Library] | [Version] | [Justification — Source: Rules-coding-standards/state-management.md] |
| HTTP Client | [Library] | [Version] | [Justification — Source: Rules-architecture-standards/data-fetching.md] |
| Testing | [Framework(s)] | [Version] | [Justification — Source: Rules-coding-standards/testing.md] |
| Build Tool | [Tool] | [Version] | [Justification — Source: Rules-architecture-standards/ci-cd.md] |
| Styling | [Library/Approach] | [Version] | [Justification — Source: Rules-styling-guide/css-methodology.md] |
| Linting / Formatting | [Tools] | [Version] | [Per Rules-architecture-standards/ci-cd.md] |

### 1.3 Top Architectural Risks & Mitigations

[All Critical and High items from TDD must appear here.]

| # | Risk (from TDD) | Severity | Target Mitigation |
|---|---|---|---|
| 1 | [Risk description — Source: TDD-D[N], Score [N]] | Critical | [Mitigation strategy in target technology] |
| 2 | [Risk description — Source: TDD-D[N], Score [N]] | Critical | [Mitigation strategy in target technology] |
| 3 | [Risk description — Source: TDD-D[N], Score [N]] | High | [Mitigation strategy in target technology] |
| [N] | [Risk description] | [Severity] | [Mitigation strategy] |

### 1.4 Migration Philosophy

| Category | Decision | Rationale |
|---|---|---|
| **Replicate** | [Functionality to keep as-is] | [Rationale — Source: READ-L3] |
| **Redesign** | [Functionality to restructure] | [Rationale — Source: TDD, Rules-anti-patterns/] |
| **Intentionally Drop** | [Functionality to remove] | [Rationale] |
| **Complete (New)** | [New functionality to add] | [Rationale — Source: READ-L2/L6/L7] |

### 1.5 Source-to-Target Construct Glossary

| Source Construct | Target Equivalent | Example |
|---|---|---|
| [Source pattern] | [Target pattern] | [Source example] → [Target example] |
| [Source pattern] | [Target pattern] | [Source example] → [Target example] |
| [Source pattern] | [Target pattern] | [Source example] → [Target example] |

[Source: READ-L1, Rules-coding-standards/]

---

## 2. System Architecture (L1)

### 2.1 Application Topology

```mermaid
flowchart TD
    subgraph Presentation["Presentation Layer"]
        A[Pages / Routes] --> B[Feature Components]
        B --> C[Shared UI Components]
    end

    subgraph State["State Management Layer"]
        D[[State Manager]]
        E[[Form State]]
    end

    subgraph Service["Service Layer"]
        F[API Client]
        G[Service Modules]
    end

    subgraph Backend["Backend / Data Layer"]
        H[API / Server]
        I[ORM / Data Access]
        J[Database]
    end

    A --> D
    B --> E
    B --> G
    G --> F
    F --> H
    H --> I
    I --> J
```

[Replace with the actual target-technology topology. Source: READ-L1, Rules-architecture-standards/project-structure.md]

### 2.2 Feature Module Breakdown

| Source Subsystem | Target Feature Module | Scope |
|---|---|---|
| [Source subsystem — Source: READ-L1] | `[target/module/path]` | [Functionality — Source: READ-L1] |
| [Source subsystem] | `[target/module/path]` | [Functionality] |
| [Source subsystem] | `[target/module/path]` | [Functionality] |

### 2.3 Folder Structure

Per Rules-architecture-standards/project-structure.md:

```
[Populate the complete folder tree here, matching the rules-mandated structure.
Every feature module identified in 2.2 must appear.
Include all component, hook, page, service, type, and test subdirectories.]
```

[Source: Rules-architecture-standards/project-structure.md]

### 2.4 Environment Configuration

| Environment | [Key Variable] | [Key Variable] | Notes |
|---|---|---|---|
| Development | [Value] | [Value] | [Notes] |
| Staging | [Value] | [Value] | [Notes] |
| Production | [Value] | [Value] | [Notes] |

[Source: Rules-architecture-standards/ci-cd.md]

### 2.5 Build & Bundling Architecture

[Describe the build pipeline, code splitting, tree shaking, asset optimisation, and bundle analysis strategy per coding standards rules.]

[Source: Rules-architecture-standards/ci-cd.md, Rules-architecture-standards/performance.md]

### 2.6 Third-Party Dependencies

[List all rules-approved dependencies only. Do not add packages the rules have not sanctioned.]

| Package | Version | Justification |
|---|---|---|
| [package-name] | [^x.x.x] | [Purpose — Source: Rules-<subdir>/<file>] |
| [package-name] | [^x.x.x] | [Purpose — Source: Rules-<subdir>/<file>] |

---

## 3. Data Model (L2)

All type definitions derived from READ-L2 entities and adapted to the target language per Rules-coding-standards/.

### 3.1 Entity Type Definitions

```[target-language]
/*
 * [EntityName] — maps to source entity: [SourceEntityName]
 * Source: READ-L2-[EntityName]
 */
[target-language type/interface/class/struct definition]

/*
 * [EntityName] — maps to source entity: [SourceEntityName]
 * Source: READ-L2-[EntityName]
 */
[target-language type definition]

/* Repeat for every READ-L2 entity */
```

### 3.2 Enum / Constant Definitions

```[target-language]
/*
 * [EnumName] — derived from: [Source pattern in READ]
 * Source: READ-L2, READ-L6
 */
[target-language enum/const definition]

/* Repeat for every domain enum */
```

### 3.3 API DTO Types

```[target-language]
// ── [Entity] Request/Response DTOs ──────────────────────────

/* Create[Entity]Request — maps to READ-L5-OP-[N] */
[target-language DTO type]

/* Update[Entity]Request — maps to READ-L5-OP-[N] */
[target-language DTO type]

/* [Entity]SearchParams — maps to READ-L5-OP-[N] */
[target-language DTO type]

/* PaginatedResponse<T> — generic wrapper */
[target-language generic type]

/* Repeat per entity/feature */
```

### 3.4 Form State Types

```[target-language]
/* [Entity]FormValues — used by [ComponentName] */
[target-language form type]

/* Repeat per form */
```

### 3.5 Validation Schemas

[Per Rules-coding-standards/state-management.md, define validation schemas for every form type.]

```[target-language]
/* [Entity]Schema — validation rules for [EntityName] */
[target-language validation schema]

/* Repeat per entity form */
```

---

## 4. Component & Business Logic Design (L3)

### 4.1 Component Hierarchy

```
[AppRoot]
├── [AuthProvider / SessionProvider]
├── [Router / AppShell]
│   ├── [ProtectedRoute]
│   │   ├── [AppLayout]
│   │   │   ├── [Sidebar / Nav]
│   │   │   └── [PageOutlet]
│   │   │       ├── [Feature: Module A]
│   │   │       │   ├── [FeatureListPage]
│   │   │       │   ├── [FeatureFormPage]
│   │   │       │   └── [FeatureDetailPage]
│   │   │       └── [Feature: Module B]
│   │   │           └── [...]
│   └── [PublicRoute]
│       └── [LoginPage]
└── [SharedComponents]
    ├── [DataTable]
    ├── [FormField]
    ├── [Toast / Notification]
    └── [ConfirmDialog]
```

[Expand to reflect all feature modules from Section 2.2. Source: READ-L4]

### 4.2 Component Specification Table

| Component Name | Type | Props Interface | Responsibilities | Source Mapping |
|---|---|---|---|---|
| [ComponentName] | [Page/Feature/Shared/Layout] | `[PropsType]` | [What it does] | [Source READ-L4-SCR-XX] |
| [ComponentName] | [Type] | `[PropsType]` | [What it does] | [Source] |

[One row per component. Every READ-L4 screen must map to at least one component.]

### 4.3 Business Rule Implementations

[Every rule in READ-L3 must appear here, translated to the target language and framework.]

| Rule ID | Business Rule | Target Implementation |
|---|---|---|
| RULE-[N] | [Rule description — Source: READ-L3] | [Target implementation: validation schema, guard function, hook, service call] |
| RULE-[N] | [Rule description] | [Target implementation] |

### 4.4 Design Patterns Applied

| Pattern | Applied Where | Justification |
|---|---|---|
| [Pattern name — e.g. Composition over Configuration] | [Components / features] | [Why this pattern — Source: Rules-coding-standards/<file>] |
| [Pattern name] | [Where] | [Why] |

[Verify no pattern conflicts with Rules-anti-patterns/]

### 4.5 State Management Strategy

| Feature Module | State Type | Managed By | Rationale |
|---|---|---|---|
| [Module name] | [Server state / Local / Form / Global] | [Library/pattern] | [Source: Rules-coding-standards/state-management.md] |
| [Module name] | [Type] | [Manager] | [Rationale] |

---

## 5. Routing & Interaction Model (L4)

### 5.1 Route Definitions

| Route Path | Component | Protection | Source Screen |
|---|---|---|---|
| `[/path]` | `[ComponentName]` | [Public/Auth-Required/Role:X] | SCR-[N] — Source: READ-L4 |
| `[/path/:id]` | `[ComponentName]` | [Protection level] | SCR-[N] |

[One row per navigable view. Every READ-L4 screen must have a route.]

### 5.2 Route Configuration

```[target-language]
/*
 * Route definitions — maps all READ-L4 screens to target routes.
 * Per Rules-architecture-standards/routing.md
 */
[target-language route config code]
```

### 5.3 Navigation Graph

```mermaid
flowchart LR
    Login --> Dashboard
    Dashboard --> FeatureA_List
    FeatureA_List --> FeatureA_Add
    FeatureA_List --> FeatureA_Edit
    FeatureA_Edit --> FeatureA_List
    Dashboard --> FeatureB_List
    [Expand to cover all READ-L4 SCR-XX navigation paths]
```

[Source: READ-L4 navigation rules]

### 5.4 Error Boundary Placement

| Boundary Level | Component | Handles |
|---|---|---|
| Application | [AppErrorBoundary] | Unrecoverable errors — full-page fallback |
| Feature | [FeatureErrorBoundary] | Data fetch failures within a feature module |
| Component | [Inline try/catch] | Isolated recoverable errors |

[Source: Rules-coding-standards/error-handling.md]

### 5.5 Loading & Async Strategy

[Describe the loading, Suspense, and skeleton strategy per coding standards rules.]

[Source: Rules-architecture-standards/routing.md, Rules-architecture-standards/performance.md]

---

## 6. Service & API Layer Design (L5)

### 6.1 Service Module Catalogue

| Service Module | READ Operations Covered | Responsibilities |
|---|---|---|
| `[EntityService / useEntityHook]` | OP-[N], OP-[N], OP-[N] | [CRUD operations for entity — Source: READ-L5] |
| `[EntityService]` | OP-[N] | [Operations] |

[One service per entity/feature. Every READ-L5 operation must be covered.]

### 6.2 API Endpoint Definitions

| Method | Endpoint | Request Type | Response Type | READ Operation |
|---|---|---|---|---|
| [GET/POST/PUT/DELETE] | `[/api/resource]` | `[RequestDTO]` | `[ResponseDTO]` | OP-[N] |
| [Method] | `[/api/resource/:id]` | `[RequestDTO]` | `[ResponseDTO]` | OP-[N] |

### 6.3 Service Implementation Patterns

```[target-language]
/*
 * [EntityService / useEntityHook] — covers READ-L5 OP-[N] through OP-[N]
 * Per Rules-architecture-standards/data-fetching.md
 */
[target-language service/hook implementation skeleton]
```

[Repeat for every service module.]

### 6.4 API Error Handling & Caching Strategy

| Resource | Cache Duration | Invalidation Trigger | Error Fallback |
|---|---|---|---|
| [Entity list] | [Duration] | [On create/update/delete] | [Fallback behaviour] |
| [Entity detail] | [Duration] | [On update/delete] | [Fallback behaviour] |

[Source: Rules-architecture-standards/data-fetching.md]

---

## 7. Security & Access Control (L6)

### 7.1 Authentication Flow

[Describe the complete authentication flow addressing all TDD auth debt items. Include login, token management, session expiry, and logout.]

```[target-language]
/*
 * Authentication flow — addresses TDD-D[N] (plaintext passwords / auth issues)
 * Per Rules-architecture-standards/security.md
 */
[target-language auth implementation skeleton]
```

### 7.2 Role & Permission Matrix

Derived from READ-L6 role definitions.

| Permission | [Role A] | [Role B] | [Role C] |
|---|---|---|---|
| [ENTITY_READ] | ✓ | ✓ | ✓ |
| [ENTITY_CREATE] | ✓ | ✓ | ✗ |
| [ENTITY_UPDATE] | ✓ | ✓ | ✗ |
| [ENTITY_DELETE] | ✓ | ✗ | ✗ |

[Expand to cover all entities and roles from READ-L6.]

### 7.3 Route & Component Guards

```[target-language]
/*
 * ProtectedRoute — redirects unauthenticated users
 * RoleGuard — blocks unauthorised role access
 * Per Rules-architecture-standards/security.md
 */
[target-language guard implementation skeleton]
```

### 7.4 Security Mitigations for TDD Items

[Every Critical and High TDD security item must have a row here.]

| TDD ID | Finding | Severity | Target Mitigation |
|---|---|---|---|
| TDD-D[N] | [Security finding] | Critical | [Specific target-language mitigation — Source: Rules-architecture-standards/security.md] |
| TDD-D[N] | [Security finding] | Critical | [Specific mitigation] |
| TDD-D[N] | [Security finding] | High | [Specific mitigation] |

### 7.5 Input Validation Strategy

[Describe form and API input validation using the rules-mandated validation library.]

| Form | Validation Schema | Rules Applied |
|---|---|---|
| [FormName] | `[SchemaName]` | [Validation rules — maps to READ-L3 rules] |
| [FormName] | `[SchemaName]` | [Rules] |

---

## 8. Test Specification (L7)

### 8.1 Unit Test Specifications

[One spec block per component or service hook. Derived from READ-L7 and Rules-coding-standards/testing.md.]

#### [ComponentName / HookName]

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| UT-[N] | [Test description] | [Initial state] | [Action] | [Expected outcome] |
| UT-[N] | [Edge case] | [Initial state] | [Action] | [Expected outcome] |

[Repeat for every component and hook identified in Sections 4 and 6.]

### 8.2 Integration Test Specifications

[One scenario block per READ-L4 screen flow.]

#### [Screen / Flow Name] (SCR-[N])

| Test ID | Scenario | Given | When | Then |
|---|---|---|---|---|
| IT-[N] | [Flow description] | [App state] | [User actions] | [Expected UI and data outcome] |
| IT-[N] | [Error path] | [App state] | [Action that triggers error] | [Error handling outcome] |

[Repeat for every READ-L4 screen.]

### 8.3 E2E Critical Path Specifications

[Critical paths from READ-L7 adapted to target technology with tool-specific syntax per Rules-coding-standards/testing.md.]

#### [Critical Path Name]

```[target-language / test-DSL]
/*
 * E2E: [Path description]
 * Covers: SCR-[N], SCR-[N], OP-[N]
 * Per Rules-coding-standards/testing.md
 */
[target-language E2E test skeleton]
```

[Repeat for every critical path.]

### 8.4 Mock Data Factories

```[target-language]
/*
 * Mock data factories — used across unit and integration tests
 * Per Rules-coding-standards/testing.md
 */

[function/method createMock[EntityName](overrides?) {
  return {
    [field]: [defaultValue],
    ...overrides,
  };
}]

/* Repeat per entity */
```

### 8.5 Coverage Thresholds & CI Gate Requirements

Per Rules-coding-standards/testing.md and Rules-architecture-standards/ci-cd.md:

```[config-format]
{
  "coverage": {
    "lines":      [threshold from rules],
    "branches":   [threshold from rules],
    "functions":  [threshold from rules],
    "statements": [threshold from rules]
  }
}
```

**CI Pipeline Gates:**

| Gate | Requirement | Blocks Deploy? |
|---|---|---|
| Type-check / Compile | [Command from rules] — zero errors | Yes |
| Lint | [Command from rules] — zero errors | Yes |
| Unit tests | All pass | Yes |
| Coverage | >= [rules threshold]% lines | Yes |
| Integration tests | All pass | Yes |
| E2E tests (critical paths) | All pass | Yes |
| Bundle / binary size | [rules limit] | Warning only |

[Source: Rules-architecture-standards/ci-cd.md, TDD-D[ZeroTestCoverageItem]]

---

## Appendix A — Validation Checklist

### A.1 Architecture & Structure

- [ ] Folder structure matches Rules-architecture-standards/project-structure.md exactly
- [ ] All source subsystems have corresponding target feature modules (Section 2.2)
- [ ] Technology stack decisions documented with coding standards rules justification (Section 1.2)
- [ ] Environment configuration strategy defined (Section 2.4)

### A.2 Data Model

- [ ] One type definition per READ-L2 entity
- [ ] All enums defined per rules naming conventions
- [ ] All API DTOs have separate Request and Response types
- [ ] All form state types defined
- [ ] All type definitions reference source entities in comments

### A.3 Component Design

- [ ] Component hierarchy includes every READ-L4 screen (Section 4.1)
- [ ] Every component has: name, type, props, responsibilities, source mapping (Section 4.2)
- [ ] Design patterns applied and justified (Section 4.4)
- [ ] No prescribed pattern conflicts with Rules-anti-patterns/
- [ ] State management strategy documented per feature (Section 4.5)

### A.4 Routing & Navigation

- [ ] Every READ-L4 screen has a route definition (Section 5.1)
- [ ] All routes have protection level specified
- [ ] Error boundary placement documented (Section 5.4)
- [ ] Loading / async strategy defined (Section 5.5)

### A.5 Services & APIs

- [ ] Every READ-L5 operation is covered by a service module (Section 6.1)
- [ ] All API error types defined (Section 6.4)
- [ ] Caching strategy documented per resource (Section 6.4)

### A.6 Security

- [ ] Authentication flow fully specified (Section 7.1)
- [ ] All roles and permissions from READ-L6 mapped to target guards (Section 7.2)
- [ ] Every Critical/High TDD finding has a target mitigation (Section 7.4)
- [ ] Input validation strategy defined for all forms (Section 7.5)

### A.7 Testing

- [ ] Coverage targets match rules thresholds (Section 8.5)
- [ ] Test scenarios in Given/When/Then format for all major flows
- [ ] Mock data factories defined with target-language types (Section 8.4)
- [ ] CI gate configuration matches rules (Section 8.5)

### A.8 Cross-Document Traceability

- [ ] Every READ entity → DD Section 3
- [ ] Every READ rule (RULE-x) → DD Section 4.3
- [ ] Every READ screen (SCR-xx) → DD Sections 4.2 and 5.1
- [ ] Every READ operation (OP-xx) → DD Section 6.1
- [ ] Every Critical/High TDD item → DD Sections 1.3 and 7.4
- [ ] Every technology choice → DD Section 1.2 or 2.6 with rules citation

---

> **Document End** — [Target Technology] Design Document v1.0 for [Project Name]. Generated from coding standards rules, READ, and TDD per the DD Generator skill.
