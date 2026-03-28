# DD Section Extraction Guide

This guide provides per-section instructions for populating `DD_Template.md`.
For each section it specifies: which input(s) to read, what to extract, how to
adapt it to the target language, and quality rules.

The **coding standards rules** (`.claude/rules/<role>/`) are the authoritative
reference for target technology decisions. The rules directory contains four
sub-directories: `coding-standards/`, `styling-guide/`, `architecture-standards/`,
and `anti-patterns/`. Together they replace the deprecated ASD approach.

---

## How to Use This Guide

1. Read this file **in full** before touching the template.
2. For each DD section, jump to the matching entry below.
3. Follow the extraction strategy **in the order given**.
4. Apply the quality rules at the end of each entry before moving on.

---

## Global Rules (Apply to Every Section)

| Rule | Requirement |
|---|---|
| **Technology source** | All library/framework/tool choices must come from the coding standards rules. Never invent packages. |
| **READ traceability** | Every entity, rule, screen, and operation from the READ must appear in the DD. Use IDs (RULE-x, OP-xx, SCR-xx). |
| **TDD coverage** | Every Critical and High debt item must have an explicit mitigation (L6 or Exec Summary). |
| **Repo authority** | If the source repo contradicts the READ, trust the repo and note the discrepancy `[Source: repo — <file>]`. |
| **Citations** | Tag every non-trivial claim: `[Source: Rules-<subdir>/<file>]`, `[Source: READ-L<N>]`, `[Source: TDD-D<N>]`, `[Source: repo-<file>]`. |
| **No open placeholders** | Replace every `[placeholder]` or mark it `[Not found in inputs]`. |
| **Anti-pattern awareness** | Cross-check prescribed patterns against `anti-patterns/*.md` to ensure no documented anti-pattern is introduced. |

---

## Document Header & Metadata

**Primary inputs:** Coding standards rules (target tech), READ (project name, source stack)

**Extraction steps**
1. From the invocation arguments (Framework, Language), determine: target language, framework, platform type. Confirm against `coding-standards/` files.
2. From the READ INVENTORY, extract: source application name and technology.
3. Fill the header table: Source Application, Target Platform, today's date, status = `Implementation-Ready`.

**Quality rules**
- The header must unambiguously identify both the source stack and the target stack.
- Status must be `Implementation-Ready` only after the Appendix A checklist passes.

---

## 1. Executive Summary & Migration Overview

**Primary inputs:** READ INVENTORY, READ-L2, READ-L3, READ-L4, READ-L5, TDD, coding standards rules

### 1.1 Migration Scope

**Primary inputs:** READ INVENTORY, READ-L2 (entities), READ-L3 (rules), READ-L4 (screens), READ-L5 (operations)

**Extraction steps**
1. Open the READ INVENTORY section. Copy the artifact counts and types verbatim.
2. Count entities (L2), rules (L3), screens (L4), operations (L5) and enter the totals.
3. Cross-check counts against the repo file listing. If they differ, use the repo count and add a `[Source: repo — <file>]` note.

**Quality rules**
- Every count must be an integer, not a range.
- Every row must have a `[Source: READ-...]` citation.

---

### 1.2 Technology Stack Decision Table

**Primary input:** Coding standards rules

**Extraction steps**
1. Read the relevant rules files to identify the approved technology stack:
   - Language & type system: `coding-standards/typescript.md` (or language-specific file)
   - UI framework: `coding-standards/react-components.md` (or framework-specific file)
   - Routing: `architecture-standards/routing.md`
   - State management: `coding-standards/state-management.md`
   - Form management: `coding-standards/state-management.md` (form section)
   - HTTP client: `architecture-standards/data-fetching.md`
   - Testing: `coding-standards/testing.md`
   - Build tool: `architecture-standards/ci-cd.md`
   - Styling: `styling-guide/css-methodology.md`
   - Linting/formatting: `architecture-standards/ci-cd.md`
2. For each category, find the rules-mandated choice.
3. Record the exact version string from the rules. If only a major version is given (e.g. `^19`), record that.
4. Copy the justification from the rules, or paraphrase if the rules are implicit.

**Quality rules**
- Every row must have a `[Source: Rules-<subdir>/<file>]` citation.
- Do not add any technology that the rules have not listed. If the rules are silent on a category, write `[Not specified in rules]`.
- Never choose a library based on personal preference or training knowledge.

---

### 1.3 Top Architectural Risks & Mitigations

**Primary inputs:** TDD (all debt items), READ-L6 (security context), coding standards rules (`architecture-standards/security.md`)

**Extraction steps**
1. Read the TDD in full. Sort debt items by severity score descending.
2. Include **all** Critical items and **all** High items. Include Medium items if the total Critical + High count is fewer than 5.
3. For each item, write a mitigation that names a specific target-technology mechanism (e.g. a specific library, pattern, or configuration — sourced from the coding standards rules).
4. Order rows: Critical first, then High, then Medium.

**Quality rules**
- Zero Critical or High TDD items may be omitted.
- Each mitigation must be actionable (a developer can implement it from the description alone).
- Mitigation must reference the coding standards rules where they mandate the approach.

---

### 1.4 Migration Philosophy

**Primary inputs:** READ-L3 (rules to replicate), TDD (anti-patterns to redesign), READ-L1/L4/L5 (items to drop or complete), coding standards rules (`anti-patterns/`)

**Extraction steps**
1. **Replicate** — list functionality that maps cleanly from source to target with no structural change (e.g. CRUD forms, entity data, core business rules).
2. **Redesign** — list functionality that must be fundamentally restructured because the source pattern is a TDD anti-pattern, matches a documented anti-pattern in `anti-patterns/*.md`, or because the target framework demands a different approach (e.g. moving from a monolithic class to service hooks).
3. **Intentionally Drop** — list source artifacts that have no value in the target (e.g. desktop-specific patterns, unimplemented stubs, platform-specific file paths).
4. **Complete (New)** — list functionality that the READ identifies as designed but unimplemented in the source (e.g. tables with no UI, security roles with no enforcement).

**Quality rules**
- "Intentionally Drop" must be explicitly justified (not just omitted silently).
- "Complete (New)" items must cite the READ section that specifies them.

---

### 1.5 Source-to-Target Construct Glossary

**Primary inputs:** READ-L1 (source constructs), coding standards rules (target constructs), source repo (concrete examples)

**Extraction steps**
1. List the major source-language patterns (classes, modules, event handlers, data binding, etc.).
2. For each, identify its target-language equivalent using the coding standards rules.
3. Provide a concrete example from the actual codebase → actual target name.

**Quality rules**
- The glossary must cover at least the following construct categories: data model, event/handler, navigation/routing, data display, form/validation, data access, error/feedback.
- Examples must be real (from the repo or READ), not invented.

---

## 2. System Architecture (L1)

### 2.1 Application Topology

**Primary inputs:** `architecture-standards/project-structure.md`, READ-L1 (source layers)

**Extraction steps**
1. From the architecture standards, identify the mandated layer model (e.g. Presentation → State → Service → Backend, or similar).
2. Map each READ-L1 subsystem to the appropriate layer.
3. Draw the Mermaid flowchart using the rules-defined layer names and the actual target-technology components.

**Quality rules**
- Every layer described in the architecture standards must appear in the diagram.
- No source-language constructs may appear in the diagram (target only).
- The diagram must be valid Mermaid syntax.

---

### 2.2 Feature Module Breakdown

**Primary inputs:** READ-L1 (subsystems), `architecture-standards/project-structure.md` (module naming)

**Extraction steps**
1. List every READ-L1 subsystem.
2. Map each to a target module path using rules-mandated naming conventions.
3. Describe the scope in terms of READ layer identifiers.

**Quality rules**
- Every READ-L1 subsystem must have a corresponding target module.
- Module paths must follow rules conventions exactly (case, separators, nesting).

---

### 2.3 Folder Structure

**Primary input:** `architecture-standards/project-structure.md`

**Extraction steps**
1. Copy the rules-defined folder structure template verbatim.
2. Expand it by substituting the actual feature modules from Section 2.2.
3. For each feature module, include the full sub-tree: components/, hooks/ (or equivalent), pages/ (or equivalent), services/, types/, tests/.
4. Verify: every feature module from Section 2.2 must appear.

**Quality rules**
- The structure must be complete enough that a developer can create every file without asking a follow-up question.
- Use the exact file-naming conventions from the coding standards (e.g. PascalCase for components, camelCase for hooks).

---

### 2.4 Environment Configuration

**Primary input:** `architecture-standards/ci-cd.md` (env config), source repo (`.env*` files, config files)

**Extraction steps**
1. From the coding standards rules, identify required environment variables and their naming convention.
2. From the repo, find actual environment variable names in config files, `.env` examples, or README.
3. List development, staging, and production values (use placeholder values for secrets).

**Quality rules**
- Never include actual secret values.
- Environment file names must follow rules conventions.

---

### 2.5 Build & Bundling Architecture

**Primary input:** `architecture-standards/ci-cd.md`, `architecture-standards/performance.md`

**Extraction steps**
1. Extract the mandated build tool, transpiler, code-splitting strategy, and bundle-size limit from the rules.
2. Describe each in one or two sentences using target-technology names.

**Quality rules**
- Every statement must be traceable to the coding standards rules.

---

### 2.6 Third-Party Dependencies

**Primary input:** Coding standards rules (approved package list — aggregated from `architecture-standards/ci-cd.md`, `coding-standards/state-management.md`, `architecture-standards/data-fetching.md`, `coding-standards/testing.md`)

**Extraction steps**
1. List only packages the coding standards rules explicitly sanction.
2. For each, record the exact version constraint from the rules.
3. Write the purpose in terms of what READ layer or DD section it supports.

**Quality rules**
- No package may appear here unless the rules sanction it.
- Version strings must match the rules exactly (not upgraded or downgraded).

---

## 3. Data Model (L2)

**Primary inputs:** READ-L2 (entity catalogue), `coding-standards/typescript.md` or language-specific file (target type syntax), TDD (data-related debt)

### 3.1 Entity Type Definitions

**Extraction steps**
1. For each READ-L2 entity, write a target-language type definition (interface, class, struct, record — per coding standards).
2. Map every source field to a target field, applying the rules-defined type system (e.g. `Integer` → `number`, `Text` → `string`, `DateTime` → `Date | string`).
3. Add a JSDoc/comment block citing the source entity name and READ reference.

**Quality rules**
- Every READ-L2 entity → one type definition. No omissions.
- Source-language type names must not appear in the DD body (only as comments citing origin).
- Nullable / optional fields must match the READ exactly (do not add optionality not present in the source).

### 3.2 Enum / Constant Definitions

**Extraction steps**
1. Identify all READ-L2 and READ-L6 enumerated values (roles, status codes, currency codes, etc.).
2. Define each using the rules-mandated enum or constant syntax.
3. Apply rules naming conventions (e.g. SCREAMING_SNAKE_CASE for enum members, or as specified in `coding-standards/typescript.md`).

**Quality rules**
- Every enumerated value identified in the READ must be defined. No omissions.

### 3.3 API DTO Types

**Extraction steps**
1. For every READ-L5 operation, define the Request and Response types.
2. Separate read DTOs (query params, response shapes) from write DTOs (create/update payloads).
3. Define a generic paginated response wrapper if the READ uses paginated listings.

**Quality rules**
- Every DTO must reference the READ-L5 operation ID it serves (`OP-xx`).
- Request and Response types must always be separate — never reuse entity types directly as DTOs.

### 3.4 Form State Types

**Extraction steps**
1. For every READ-L4 screen that includes a data-entry form, derive one form state type.
2. Form types should reflect only the fields the user fills in (not server-generated IDs or timestamps).

**Quality rules**
- One form type per data-entry screen. No omissions.

### 3.5 Validation Schemas

**Extraction steps**
1. Use the rules-mandated validation library (from `coding-standards/state-management.md` or `coding-standards/testing.md`).
2. For each form type, write a schema that enforces every applicable READ-L3 rule.
3. Cross-reference each schema constraint back to its READ-L3 rule ID.

**Quality rules**
- Every READ-L3 rule that applies to a form field must appear as a schema constraint.
- Schema names must follow rules naming conventions.

---

## 4. Component & Business Logic Design (L3)

**Primary inputs:** READ-L3 (rules), READ-L4 (screens), `coding-standards/react-components.md`, `coding-standards/hooks.md`, `coding-standards/state-management.md`, `anti-patterns/*.md`

### 4.1 Component Hierarchy

**Extraction steps**
1. Start from the root (App / Shell / Providers).
2. Add routing scaffolding (Protected vs Public).
3. Add the layout shell.
4. For each READ-L4 screen, add a page component under the appropriate route.
5. Under each page, add its direct child feature components.
6. Add shared/reusable components at the bottom.

**Quality rules**
- Every READ-L4 SCR-xx must appear as at least one component.
- Nesting must reflect the actual render tree, not just a flat list.

---

### 4.2 Component Specification Table

**Extraction steps**
1. List every component from the hierarchy in Section 4.1.
2. For each, determine: type (Page/Feature/Shared/Layout), props interface name, responsibilities, and source screen mapping.
3. Props interface names must follow rules naming conventions.

**Quality rules**
- Every component in the hierarchy must have a row.
- "Responsibilities" must be specific (e.g. "Renders paginated inventory list; triggers delete confirmation dialog") not generic ("Displays data").

---

### 4.3 Business Rule Implementations

**Extraction steps**
1. List every READ-L3 rule by ID.
2. Determine where each rule is enforced in the target: validation schema, hook/service guard, API middleware, or route guard.
3. Write the implementation description using target-technology names from the coding standards rules.

**Quality rules**
- Every READ-L3 rule must appear. No omissions.
- The implementation column must name the specific target mechanism, not just "validate the input".

---

### 4.4 Design Patterns Applied

**Extraction steps**
1. Identify the design patterns mandated or recommended by the coding standards rules (e.g. composition over configuration from `coding-standards/react-components.md`, feature-based modules from `architecture-standards/project-structure.md`, custom hooks separation from `coding-standards/hooks.md`).
2. For each pattern, state which components or features it applies to and cite the rules file.
3. Cross-check against `anti-patterns/*.md` to ensure no prescribed pattern is a documented anti-pattern.

**Quality rules**
- Every pattern listed must be traceable to the coding standards rules.
- At minimum cover: component composition, state management, and data-fetching patterns.
- No pattern may conflict with a documented anti-pattern.

---

### 4.5 State Management Strategy

**Extraction steps**
1. For each feature module, classify the state it owns: server state (remote data), local UI state, form state, or global/shared state.
2. Assign the rules-mandated library or pattern for each type (per `coding-standards/state-management.md` decision rules).
3. Note any cross-feature state dependencies.

**Quality rules**
- Every feature module from Section 2.2 must have a row.
- State type and manager must both be traceable to the coding standards rules.

---

## 5. Routing & Interaction Model (L4)

**Primary inputs:** READ-L4 (screen inventory, navigation graph), READ-L6 (role access per screen), `architecture-standards/routing.md`

### 5.1 Route Definitions

**Extraction steps**
1. For each READ-L4 screen, define one route: path, component, protection level.
2. Path conventions must follow the rules (e.g. kebab-case, RESTful patterns — per `architecture-standards/routing.md`).
3. Protection level: derive from READ-L6 (which roles can access this screen?).

**Quality rules**
- Every READ-L4 screen → one route definition. No omissions.
- Route paths must not conflict.
- Dynamic segments (`:id`, `:slug`) must match the entity ID field from Section 3.1.

---

### 5.2 Route Configuration

**Extraction steps**
1. Write the route configuration code using the rules-mandated routing library (from `architecture-standards/routing.md`).
2. Include lazy-loading / code-splitting if the rules mandate it (per `architecture-standards/performance.md`).
3. Nest routes that share a layout under a common parent route.

**Quality rules**
- Every route from Section 5.1 must appear in the configuration code.
- Route guards must reference the components defined in Section 7.3.

---

### 5.3 Navigation Graph

**Extraction steps**
1. Draw the Mermaid flowchart from the READ-L4 navigation rules.
2. Each node is a screen (SCR-xx label). Each edge is a navigation action (button click, form submit, redirect).
3. Mark guarded transitions (requires auth / role) with a label on the edge.

**Quality rules**
- Every READ-L4 SCR-xx must appear as a node.
- The graph must be valid Mermaid syntax.

---

### 5.4 Error Boundary Placement

**Extraction steps**
1. Identify the rules-mandated error boundary strategy (from `coding-standards/error-handling.md`).
2. Define at minimum: application-level, feature-level, and component-level boundaries.
3. Specify the fallback UI for each level.

**Quality rules**
- Placement must be traceable to the coding standards rules.

---

### 5.5 Loading & Async Strategy

**Extraction steps**
1. Extract the rules-mandated loading/Suspense pattern (skeleton screens, spinners, lazy boundaries — from `architecture-standards/routing.md` and `architecture-standards/performance.md`).
2. Map each async data dependency (READ-L5 operation) to its loading state strategy.

**Quality rules**
- Every async operation in Section 6 must have a corresponding loading state described here.

---

## 6. Service & API Layer Design (L5)

**Primary inputs:** READ-L5 (operation catalogue), `architecture-standards/data-fetching.md`

### 6.1 Service Module Catalogue

**Extraction steps**
1. Group READ-L5 operations by entity/feature.
2. For each group, define a service module (hook, class, or function — per coding standards rules).
3. List the READ operation IDs (OP-xx) each module covers.

**Quality rules**
- Every READ-L5 operation → covered by exactly one service module. No omissions.

---

### 6.2 API Endpoint Definitions

**Extraction steps**
1. For each READ-L5 operation, define the API endpoint: HTTP method, path, request type, response type.
2. HTTP methods must follow REST conventions unless the coding standards specify otherwise (GET=read, POST=create, PUT/PATCH=update, DELETE=delete).
3. Reference the request/response types defined in Section 3.3.

**Quality rules**
- Every READ-L5 operation → one endpoint row. No omissions.
- All types must reference Section 3.3 DTOs — never use raw/untyped shapes.

---

### 6.3 Service Implementation Patterns

**Extraction steps**
1. Write implementation skeletons for each service module using the rules-mandated HTTP client and service pattern (from `architecture-standards/data-fetching.md`).
2. Include error handling per the rules error-handling strategy (from `coding-standards/error-handling.md`).
3. Include cache integration using the rules-mandated caching library (from `architecture-standards/data-fetching.md`).

**Quality rules**
- Error types must be target-typed — never `any` or untyped catches.
- Skeletons must be complete enough for a developer to implement without further design decisions.

---

### 6.4 API Error Handling & Caching Strategy

**Extraction steps**
1. For each resource type (list vs detail), define the cache duration and invalidation triggers.
2. Define the error fallback behaviour for each resource (stale data, empty state, error message).
3. Reference the rules-mandated caching library and configuration (from `architecture-standards/data-fetching.md`).

**Quality rules**
- Every entity/resource must have a cache entry. No omissions.
- Invalidation triggers must align with the mutation operations in Section 6.2.

---

## 7. Security & Access Control (L6)

**Primary inputs:** READ-L6 (roles, permissions, auth flow), TDD (security debt items), `architecture-standards/security.md`

### 7.1 Authentication Flow

**Extraction steps**
1. Map the READ-L6 auth pseudocode to a target-language implementation skeleton.
2. Address every TDD auth debt item explicitly (e.g. plaintext passwords → bcrypt; no token management → JWT with httpOnly cookies — per `architecture-standards/security.md`).
3. Cover: login, token issuance, token storage, session expiry, token refresh, and logout.

**Quality rules**
- Every TDD auth debt item must be named and mitigated.
- Auth flow must address password hashing, token storage location, session expiry, and logout. None may be omitted.

---

### 7.2 Role & Permission Matrix

**Extraction steps**
1. Copy every READ-L6 role as a column header.
2. Copy every READ-L6 permission as a row.
3. Mark each cell ✓ (allowed) or ✗ (denied) per the READ-L6 access control rules.

**Quality rules**
- Matrix must be complete — every role × every permission must have an explicit ✓ or ✗.
- No roles or permissions from READ-L6 may be omitted.

---

### 7.3 Route & Component Guards

**Extraction steps**
1. Write route guard and component guard skeletons using the rules-mandated patterns (from `architecture-standards/security.md` and `architecture-standards/routing.md`).
2. Guards must enforce the protection levels defined in Section 5.1.
3. Include both authentication guards (is the user logged in?) and authorisation guards (does the user have the required role/permission?).

**Quality rules**
- Guards must reference the role/permission constants defined in Section 3.2.

---

### 7.4 Security Mitigations for TDD Items

**Extraction steps**
1. List every Critical and High TDD security item.
2. For each, write a specific mitigation naming the target mechanism (library, pattern, configuration).
3. Cross-reference to the coding standards rules file that mandates the approach.

**Quality rules**
- Zero Critical or High TDD security items may be omitted.
- Each mitigation must be actionable — a developer can implement it from the description alone.

---

### 7.5 Input Validation Strategy

**Extraction steps**
1. Map every data-entry form (from READ-L4) to its validation schema (from Section 3.5).
2. List the READ-L3 rules each schema enforces.
3. Describe where validation runs: client-side only, server-side only, or both.

**Quality rules**
- Every form must have a validation schema entry.
- Every READ-L3 validation rule must appear in at least one schema.

---

## 8. Test Specification (L7)

**Primary inputs:** READ-L7 (test catalogue, E2E journeys), `coding-standards/testing.md`

### 8.1 Unit Test Specifications

**Extraction steps**
1. For every component and service hook identified in Sections 4 and 6, write at least:
   - One happy-path test
   - One edge-case or error-path test
   - One boundary-value test (if the component has numeric or string inputs)
2. Format every scenario in Given/When/Then.
3. Assign sequential IDs: UT-1, UT-2, UT-3 …

**Quality rules**
- Every component and hook from Sections 4 and 6 must have at least one unit test. No omissions.
- Test IDs must be unique across the entire document.

---

### 8.2 Integration Test Specifications

**Extraction steps**
1. For every READ-L4 screen flow (SCR-xx), write at least:
   - One complete happy-path scenario (user completes the screen successfully)
   - One error-path scenario (validation failure, API error, permission denied, etc.)
2. Format every scenario in Given/When/Then.
3. Assign sequential IDs: IT-1, IT-2, IT-3 …

**Quality rules**
- Every READ-L4 screen must have at least one integration test scenario. No omissions.

---

### 8.3 E2E Critical Path Specifications

**Extraction steps**
1. From READ-L7 critical journeys, write test skeletons using the rules-mandated E2E tool (from `coding-standards/testing.md`).
2. Each skeleton must cover: navigation to the screen, user interactions, and assertions on outcome.
3. Group related screens into end-to-end flows (e.g. login → add item → verify item in list).

**Quality rules**
- All critical paths identified in READ-L7 must have an E2E skeleton.
- Skeleton syntax must use the rules-mandated E2E framework exactly.

---

### 8.4 Mock Data Factories

**Extraction steps**
1. Write one factory function per READ-L2 entity.
2. Each factory must accept an `overrides` parameter so tests can customise individual fields.
3. Default values must be valid and must satisfy the READ-L2 field constraints.

**Quality rules**
- One factory per READ-L2 entity. No omissions.
- Factory return types must use the entity type definitions from Section 3.1.

---

### 8.5 Coverage Thresholds & CI Gate Requirements

**Extraction steps**
1. Copy coverage thresholds verbatim from the coding standards rules (`coding-standards/testing.md`) — do not lower them.
2. List every CI gate from the rules (`architecture-standards/ci-cd.md`) with its exact command and block/warn status.
3. Include the zero-test-coverage TDD debt item as justification for the coverage gate.

**Quality rules**
- Coverage thresholds must match the coding standards rules exactly.
- Every gate must have an explicit "Blocks Deploy?" value (Yes or Warning only).

---

## Language-Specific Adaptation Notes

When the coding standards rules specify the target technology, apply these adaptation patterns.
If the target is not listed below, derive the equivalent pattern from the rules.

### React (TypeScript)

| DD Element | Target Construct |
|---|---|
| Entity type definition | `interface [EntityName]` with JSDoc (no `I` prefix per `coding-standards/typescript.md`) |
| Enum | String union type preferred, or `enum [EnumName]` for complex cases |
| Form state type | `type [Entity]FormValues = {...}` |
| Validation schema | Zod schema: `z.object({...})` (per `coding-standards/state-management.md`) |
| Service module | Custom hook: `use[Entity]()` + TanStack Query (per `architecture-standards/data-fetching.md`) |
| Route guard | `<ProtectedLayout>` wrapper component (per `architecture-standards/routing.md`) |
| Page component | `[EntityName]Page.tsx` — `export function` |
| Feature component | `[EntityName][Role].tsx` — `export function` |
| State management | Zustand for global; TanStack Query for server state; `useState`/`useReducer` for local (per `coding-standards/state-management.md`) |
| Error handling | `ErrorBoundary` class component + `ErrorMessage` component (per `coding-standards/error-handling.md`) |
| E2E tool | Playwright (`test(...)`, `expect(...).toBeVisible()`) (per `coding-standards/testing.md`) |
| Unit test tool | Vitest + Testing Library (`describe`, `it`, `expect`) (per `coding-standards/testing.md`) |

### Vue 3 (TypeScript)

| DD Element | Target Construct |
|---|---|
| Entity type definition | `interface [EntityName]` |
| Service module | Composable: `use[Entity]()` returning reactive refs |
| Page component | `[Entity]View.vue` — `<script setup lang="ts">` |
| Route guard | Navigation guard `beforeEach` + `meta.requiresAuth` |
| State management | Pinia store: `defineStore('[entity]', ...)` |
| Form validation | Vee-Validate + Zod or Yup |

### Angular (TypeScript)

| DD Element | Target Construct |
|---|---|
| Entity type definition | `interface [EntityName]` or `class [EntityName] implements ...` |
| Service module | `@Injectable() [Entity]Service` |
| Page component | `[entity].component.ts` + `[entity].component.html` |
| Route guard | `CanActivate` / `CanActivateFn` guard |
| State management | NgRx store or Signals |
| Form validation | Reactive forms with `Validators.*` |

### Next.js (TypeScript / React)

| DD Element | Target Construct |
|---|---|
| Page component | `app/[entity]/page.tsx` (App Router) |
| Server Component | Default (no `'use client'` directive) |
| Client Component | `'use client'` at top of file |
| Data fetching | `fetch()` in Server Components; TanStack Query in Client Components |
| Route guard | `middleware.ts` + `NextResponse.redirect` |
| API route | `app/api/[entity]/route.ts` |

### Python (FastAPI / Django / Flask)

| DD Element | Target Construct |
|---|---|
| Entity type definition | Pydantic `BaseModel` class |
| Service module | Service class in `services/[entity]_service.py` |
| Route | FastAPI `@router.[method]("/path")` or Django URL pattern |
| Route guard | FastAPI dependency `Depends(get_current_user)` or Django middleware |
| Validation schema | Pydantic model with `Field(...)` validators |
| Test | Pytest `test_[scenario]` function with `TestClient` |

### Java / Kotlin (Spring Boot)

| DD Element | Target Construct |
|---|---|
| Entity type definition | JPA `@Entity` class or Kotlin data class |
| DTO | `record [Entity]Request(...)` / `data class [Entity]Request(...)` |
| Service module | `@Service [Entity]Service` class |
| Controller | `@RestController @RequestMapping("/api/[entity]")` |
| Route guard | Spring Security `SecurityFilterChain` / `@PreAuthorize` |
| Validation | Bean Validation `@Valid`, `@NotBlank`, `@Min` annotations |
| Test | JUnit 5 `@Test` with `@SpringBootTest` or `@WebMvcTest` |

### .NET (C#)

| DD Element | Target Construct |
|---|---|
| Entity type definition | `record [EntityName](...)` or POCO class |
| DTO | `record [Entity]Request(...)` |
| Service module | `I[Entity]Service` interface + `[Entity]Service` class |
| Controller | `[Entity]Controller : ControllerBase` with `[Route("api/[entity]")]` |
| Route guard | ASP.NET `[Authorize(Roles = "...")]` or middleware |
| Validation | FluentValidation `AbstractValidator<[Entity]Request>` |
| Test | xUnit `[Fact]` / `[Theory]` with `WebApplicationFactory` |

---

## Checklist Before Writing Output

Run through every item below. Fix failures before saving the DD.

- [ ] Every READ-L2 entity has a type definition in Section 3
- [ ] Every READ-L3 rule appears in Section 4.3
- [ ] Every READ-L4 screen maps to a component (Section 4.2) and a route (Section 5.1)
- [ ] Every READ-L5 operation has an API endpoint (Section 6.2)
- [ ] Every Critical/High TDD item has a mitigation in Sections 1.3 and 7.4
- [ ] Every technology choice in Sections 1.2 and 2.6 cites the coding standards rules
- [ ] Every section has `[Source: ...]` citations on non-trivial claims
- [ ] Zero `[placeholder]` strings remain (replaced or marked `[Not found in inputs]`)
- [ ] All code blocks use the correct target-language syntax
- [ ] Coverage thresholds match the coding standards rules exactly
- [ ] No prescribed pattern conflicts with a documented anti-pattern
- [ ] The Appendix A checklist is complete
