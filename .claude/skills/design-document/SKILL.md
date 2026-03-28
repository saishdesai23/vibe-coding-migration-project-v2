---
name: design-document
description: >
  Generate a fully populated Design Document (DD) ready for code generation,
  by synthesising three inputs: coding standards rules (from .claude/rules/),
  a Reverse-Engineered Analysis Document, a Technical Debt Document,
  and a source-code repository. The target technology, language, and framework
  are provided by the user and determine which rules directory is loaded.
  Populates Design_Document_Template.md section by section.
  Trigger on phrases like "generate a design document", "create a DD",
  "build the design doc from the READ", "populate the DD template",
  "make this ready for code generation", or any request that combines
  coding standards with a READ and source code to produce an
  implementation-ready design blueprint.
---

# Design Document Generator

Produce a fully populated, implementation-ready Design Document by synthesising coding standards rules, a Reverse-Engineered Analysis Document, a Technical Debt Document, and a source-code repository. The output drives the next step: **code generation**.

## Invocation Format

```
/design-document <SourceRepo>, <Framework>, <Language>
```

- **SourceRepo** = path to the source code directory. The directory name becomes the **System Name**.
- **Framework** = the target framework name (e.g., `React`, `Django`, `Spring`).
- **Language** = the target language (e.g., `TypeScript`, `Python`, `Java`).

All three parameters are **required**. If any is missing from the invocation, ask the user before proceeding.

The Framework and Language determine which coding standards rules directory to load (see Rules Resolution below).

## Rules Resolution

The skill resolves the coding standards directory based on the Framework and Language:

| Framework | Language | Role | Rules Directory |
|---|---|---|---|
| React | TypeScript | frontend | `.claude/rules/frontend/` |
| Vue | TypeScript | frontend | `.claude/rules/frontend/` |
| Angular | TypeScript | frontend | `.claude/rules/frontend/` |
| Django | Python | backend | `.claude/rules/backend/` |
| Spring | Java | backend | `.claude/rules/backend/` |
| .NET | C# | backend | `.claude/rules/backend/` |
| Next.js | TypeScript | fullstack | `.claude/rules/fullstack/` |

If the resolved rules directory does not exist, inform the user that coding standards for the requested stack have not been authored yet, and ask whether to proceed without rules or to create the rules first.

## Directory Layout

```
<ProjectRoot>/
├── .claude/
│   └── rules/
│       └── <role>/                                             ← coding standards (replaces ASD)
│           ├── README.md
│           ├── coding-standards/                               ← language & framework conventions
│           ├── styling-guide/                                  ← UI styling & accessibility
│           ├── architecture-standards/                         ← project structure, routing, data, security, perf, CI
│           └── anti-patterns/                                  ← patterns to avoid
├── templates/
│   └── Design_Document_Template.md                             ← input template
├── execution_guides/
│   └── Design_Document_Guide.md                                ← extraction reference (read once upfront)
├── outputs/
│   ├── Reverse_Engineered_Analysis_Document_<SystemName>.md    ← input: READ
│   ├── Technical_Debt_Document_<SystemName>.md                 ← input: TDD
│   └── Design_Document_<SystemName>.md                         ← output written here
└── <SourceRepo>/                                               ← source repo to analyse
```

## Inputs

| # | Input | Path | Description |
|---|---|---|---|
| 1 | Coding Standards Rules | `.claude/rules/<role>/` (resolved from Framework + Language) | Defines the **target** technology standards: language conventions, component patterns, state management, routing, data fetching, security, performance, testing, styling, accessibility, CI/CD, and anti-patterns. **Replaces the deprecated ASD approach.** |
| 2 | Reverse-Engineered Analysis Document | `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` | Language-agnostic blueprint of the **source** system (entities, business rules, screens, operations, security, tests). |
| 3 | Technical Debt Document | `outputs/Technical_Debt_Document_<SystemName>.md` | Catalogued risks, anti-patterns, and defects found in the source codebase that must be addressed in the target. |
| 4 | Source repository | `<SourceRepo>/` path from invocation | Actual source code — used for spot-checks and cross-referencing. |
| 5 | Template | `templates/Design_Document_Template.md` | The Design Document template to populate. |
| 6 | Extraction guide | `execution_guides/Design_Document_Guide.md` | Per-section extraction instructions. **Read once in Step 1.** |

If any of inputs 1–4 are missing, ask the user to provide them before proceeding.

> **Rules directory mapping:** The extraction guide and template both reference the coding standards rules using `Rules-<subdir>/<file>` format. The mapping from rules sub-directories to content areas is:
>
> | Rules Path | Content Area |
> |---|---|
> | `coding-standards/typescript.md` | Language, type system, naming conventions |
> | `coding-standards/react-components.md` + `coding-standards/hooks.md` | Component model, framework patterns |
> | `coding-standards/state-management.md` | State management, form management |
> | `coding-standards/testing.md` | Testing framework, coverage thresholds |
> | `coding-standards/error-handling.md` | Error handling patterns |
> | `architecture-standards/project-structure.md` | Folder layout, module naming |
> | `architecture-standards/routing.md` | Routing library, navigation patterns |
> | `architecture-standards/data-fetching.md` | HTTP client, caching, service patterns |
> | `architecture-standards/security.md` | Auth, XSS prevention, RBAC |
> | `architecture-standards/performance.md` | Bundle budgets, Web Vitals, lazy loading |
> | `architecture-standards/ci-cd.md` | Build config, linting, CI gates, dependencies |
> | `styling-guide/css-methodology.md` + `styling-guide/design-tokens.md` | Styling approach, design tokens |
> | `styling-guide/accessibility.md` | WCAG compliance |
> | `styling-guide/responsive-design.md` | Responsive layout patterns |
> | `anti-patterns/*.md` | Patterns to avoid (React, TypeScript, architecture) |

## Output

| Output | Path |
|---|---|
| Populated Design Document | `outputs/Design_Document_<SystemName>.md` |

If the calling agent provided an explicit output path (e.g., via OUTPUT_DIR), use that instead.

---

## Template Section Checklist

Carry this compact checklist — do not hold the full template in working context during extraction:

| Section | Contents | Primary Inputs |
|---|---|---|
| Header | System name, source→target description, version, date, status | Rules, READ |
| §1 | Executive Summary: migration scope, tech stack decision table, top risks, migration philosophy, source→target glossary | READ (all layers), TDD, Rules |
| §2 (L1) | System Architecture: topology diagram, feature module breakdown, folder structure, env config, build architecture, dependencies | Rules (architecture-standards), READ-L1 |
| §3 (L2) | Data Model: entity type definitions, enum/constant definitions, API DTO types, form state types, validation schemas | READ-L2, Rules (coding-standards), TDD |
| §4 (L3) | Component & Business Logic: component hierarchy, component specs, business rule implementations, design patterns, state management | READ-L3/L4, Rules (coding-standards, anti-patterns) |
| §5 (L4) | Routing & Interaction: route definitions, route protection, navigation graph, error boundaries, loading strategy | READ-L4, Rules (architecture-standards/routing) |
| §6 (L5) | Service & API Layer: service catalogue, API endpoints, error handling, caching strategy | READ-L5, Rules (architecture-standards/data-fetching) |
| §7 (L6) | Security & Access Control: auth flow, role-permission matrix, security mitigations, input validation | READ-L6, TDD, Rules (architecture-standards/security) |
| §8 (L7) | Test Specification: unit tests, integration tests, E2E scenarios, mock factories, coverage thresholds, CI gates | READ-L7, Rules (coding-standards/testing) |
| Appendix A | Validation Checklist: one item per architectural decision confirming alignment with coding standards | All inputs |

---

## Global Rules (apply to every section)

| Rule | Requirement |
|---|---|
| **Technology source** | All library/framework/tool choices must come from the coding standards rules. Never invent packages. If rules are silent on a category, write `[Not specified in rules]`. |
| **READ traceability** | Every entity, rule, screen, and operation from the READ must appear in the DD. Use IDs (RULE-x, OP-xx, SCR-xx). |
| **TDD coverage** | Every Critical and High debt item must have an explicit mitigation (§7/L6 or §1 Executive Summary). |
| **Repo authority** | If the source repo contradicts the READ, trust the repo and note `[Source: repo — <file>]`. |
| **Citations** | Tag every non-trivial claim: `[Source: Rules-<subdir>/<file>]`, `[Source: READ-L<N>]`, `[Source: TDD-D<N>]`, `[Source: repo-<file>]`. |
| **No open placeholders** | Replace every `[placeholder]` or mark it `[Not found in inputs]`. |
| **Anti-pattern awareness** | When defining patterns, cross-check against `anti-patterns/*.md` to ensure the DD does not prescribe any documented anti-pattern. |

---

## Step-by-Step Process

### Step 1 — Load All References (once, in parallel)

Read these **in parallel** — they are independent inputs:

1. **Coding Standards Rules** — Read all files in `.claude/rules/<role>/` to extract the **Target Profile**:

| Field | Where to Find It |
|---|---|
| Primary language | `coding-standards/typescript.md` (or language-specific file) — compiler config, type system |
| UI framework / runtime | `coding-standards/react-components.md` — component declaration patterns |
| Key libraries | `coding-standards/state-management.md` — approved state tools; `architecture-standards/data-fetching.md` — HTTP client, caching; `architecture-standards/ci-cd.md` — dependency list |
| Folder / module conventions | `architecture-standards/project-structure.md` — full folder layout, naming rules |
| Naming conventions | `coding-standards/typescript.md` — naming table; `architecture-standards/project-structure.md` — file naming |
| Testing framework & coverage | `coding-standards/testing.md` — test stack, coverage thresholds, test writing rules |
| Linting / formatting rules | `architecture-standards/ci-cd.md` — ESLint config, Prettier config, quality gates |
| Security requirements | `architecture-standards/security.md` — auth, XSS, CSRF, CSP, secrets, RBAC |
| Styling approach | `styling-guide/css-methodology.md` + `styling-guide/design-tokens.md` |
| Accessibility standards | `styling-guide/accessibility.md` — WCAG compliance target |
| Performance standards | `architecture-standards/performance.md` — bundle budgets, Web Vitals targets |
| Anti-patterns to avoid | `anti-patterns/*.md` — React, TypeScript, and architecture anti-patterns |

   **Reading strategy:** Read the `README.md` first to understand the structure, then read each sub-directory's files. Retain the Target Profile in context — do **not** re-read per section.

2. **READ** — Read `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` in full. Note entity names, rule IDs (RULE-x), operation IDs (OP-xx), screen IDs (SCR-xx), role definitions.

3. **TDD** — Read `outputs/Technical_Debt_Document_<SystemName>.md` in full. Note each debt item ID, severity, and affected area.

4. **Extraction guide** — Read `execution_guides/Design_Document_Guide.md` in full. Retain in context — do **not** re-read per section. The guide directly references the coding standards rules files.

5. **Template** — Note the Section Checklist above as your completeness tracker. Do **not** carry the full template in working context.

6. Note today's date for the document header.

### Step 2 — Lightweight Repo Spot-Check

**Do NOT run a full `find` scan of the repo.** The READ was already generated from this repo by the pipeline.

Instead, do a targeted spot-check using `Glob` and `Grep`:
- Verify the repo path exists and identify the primary language from manifest files
- Spot-check 2–3 key files referenced in the READ (entry point, main entity/model file, a route/screen file)
- Only do a deeper read if a discrepancy is found between repo and READ

This keeps the parent context lean. The READ is the authoritative source unless contradicted.

### Step 3 — Populate the DD Section by Section

Read `templates/Design_Document_Template.md` as the structural skeleton. Fill each section in order using the Section Checklist and inputs loaded in Step 1.

**Population sequence:**

1. **Header & Metadata** — project name, source→target description, version, date, status `Implementation-Ready`. Target Platform = `<Language>/<Framework>` from invocation args.

2. **§1 Executive Summary** —
   - Migration scope tables from READ INVENTORY
   - Tech stack decision table from Rules Target Profile (libraries listed in `coding-standards/state-management.md`, `architecture-standards/data-fetching.md`, `architecture-standards/ci-cd.md`, etc.)
   - Top risks table from TDD (all Critical + all High; add Medium if Critical+High < 5)
   - Migration philosophy (Replicate / Redesign / Drop / New) from READ-L3, TDD, Rules (anti-patterns inform what to redesign)
   - Source→target construct glossary from READ-L1, Rules, repo examples

3. **§2 (L1) System Architecture** —
   - Application topology (layers from `architecture-standards/project-structure.md`, map READ-L1 subsystems)
   - Feature module breakdown (READ-L1 subsystems → target module paths per rules naming conventions)
   - Folder structure (`architecture-standards/project-structure.md` conventions expanded with actual feature modules)
   - Environment config (`architecture-standards/ci-cd.md` env conventions + repo `.env*` files)
   - Build & bundling (`architecture-standards/ci-cd.md` build tool, `architecture-standards/performance.md` code-splitting, bundle-size limits)
   - Third-party dependencies (rules-approved only, with version constraints from `architecture-standards/ci-cd.md`)

4. **§3 (L2) Data Model** —
   - Target-language type definitions for every READ-L2 entity (per `coding-standards/typescript.md` type system)
   - Enum/constant definitions from READ-L2/L6
   - API DTO / request-response types
   - Form state types
   - Validation schemas (per `coding-standards/state-management.md` form section — Zod + React Hook Form for React/TS)

5. **§4 (L3) Component & Business Logic** —
   - Component hierarchy mapping READ-L4 screens → target components (per `coding-standards/react-components.md`)
   - Component specification table (name, type, props, responsibilities, source mapping)
   - Business rule implementations (every READ-L3 rule, rewritten in target idioms per `coding-standards/hooks.md`)
   - Design patterns applied (from `coding-standards/react-components.md` composition patterns, verified against `anti-patterns/*.md`)
   - State management strategy (per `coding-standards/state-management.md` decision rules)

6. **§5 (L4) Routing & Interaction** —
   - Route definitions (one per READ-L4 screen, per `architecture-standards/routing.md`)
   - Route protection levels
   - Navigation graph
   - Error boundary placement (per `coding-standards/error-handling.md`)
   - Loading / Suspense strategy

7. **§6 (L5) Service & API Layer** —
   - Service hook/client catalogue (one per READ-L5 operation group, per `architecture-standards/data-fetching.md`)
   - API endpoint definitions
   - Error handling strategy (per `coding-standards/error-handling.md`)
   - Caching strategy (per `architecture-standards/data-fetching.md` TanStack Query configuration)

8. **§7 (L6) Security & Access Control** —
   - Authentication flow (addressing TDD auth debts, per `architecture-standards/security.md`)
   - Role-permission matrix from READ-L6
   - Security mitigations for every Critical/High TDD item (using mechanisms from `architecture-standards/security.md`)
   - Input validation strategy (per `architecture-standards/security.md` input validation section)

9. **§8 (L7) Test Specification** —
   - Unit test cases for every component and hook (per `coding-standards/testing.md` RTL + Vitest standards)
   - Integration test scenarios (Given/When/Then) for every READ-L4 screen flow
   - E2E scenarios for critical paths (per `coding-standards/testing.md` Playwright standards)
   - Mock data factories
   - Coverage thresholds from `coding-standards/testing.md`
   - CI gate configuration from `architecture-standards/ci-cd.md`

10. **Appendix A — Validation Checklist** — one item per architectural decision confirming alignment with the coding standards rules.

### Step 4 — Quality Gate Pass

Before writing, verify:

| Gate | Check |
|---|---|
| Technology alignment | Every library and pattern matches the coding standards rules |
| Anti-pattern check | No prescribed pattern matches a documented anti-pattern in `anti-patterns/*.md` |
| READ coverage | Every entity, rule, screen, and operation from the READ appears in the DD |
| TDD coverage | Every Critical/High debt item has a named mitigation |
| No open placeholders | Zero `[placeholder]` strings remain |
| Source citations | Every non-trivial claim has a `[Source: ...]` tag |
| Code-generation readiness | A developer can generate code from this document without asking a follow-up question |

Fix any failures before writing.

### Step 5 — Write Output

```bash
mkdir -p outputs
# Write to: outputs/Design_Document_<SystemName>.md
```

Confirm the resolved output path to the user before writing.

### Step 6 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "outputs/Design_Document_<SystemName>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the document ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-extract the truncated section and append it.

3. **Section completeness** — Grep the written file for all expected top-level headings from the template (Header, §1 Executive Summary, §2 System Architecture, §3 Data Model, §4 Component & Business Logic, plus all subsections). Every section must be present. Report any missing sections.

4. **Placeholder scan** — Search the written file for any remaining `[placeholder]`, `[TODO]`, `[TBD]`, `{{placeholder}}`, or `<placeholder>` markers. Each found marker is a completeness failure — go back and fill it with extracted content.

5. **READ traceability check** — Verify that every READ-L2 entity, READ-L3 rule (RULE-x), READ-L4 screen (SCR-xx), and READ-L5 operation (OP-xx) referenced in the READ is present in the DD. Grep for the IDs. Report any missing mappings.

6. **Minimum length check** — Verify the file is at least 300 lines. A shorter DD likely indicates incomplete synthesis.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete document as final output.

---

## Output Quality Standard

**An AI code-generation agent (or a developer) must be able to produce working, production-ready target-language code from this document alone, with no additional context.** If any section falls short, extract further and revise before writing.

## Deprecated ASD Approach

The previous approach used a generated Architecture Standards Document (`outputs/Architecture_Standards_Document_<Framework>.md`) as the target technology reference. That approach is now **deprecated** in favour of the pre-authored coding standards rules in `.claude/rules/`. The `arch-standard-doc` and `arch-standard-doc-eval` skills remain available as a fallback but are not used by this skill.

If a user explicitly requests ASD-based DD generation, direct them to use the `arch-standard-doc` skill first and then invoke this skill — it will detect the ASD file in `outputs/` and use it as a supplementary input alongside the rules.

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| Read extraction guide once (Step 1), not per-section | ~10 file reads eliminated |
| Parallel reads of Rules, READ, TDD, guide in Step 1 | Faster input loading, no sequential bottleneck |
| Template as section checklist, not full carry | ~400+ lines freed from working context |
| Lightweight repo spot-check instead of full `find` scan | 50-90% fewer tokens on file listing |
| Global rules inlined in SKILL.md | No need to reference guide for rules already stated |
| No redundant READ verification scan | READ trusted as authoritative unless contradicted |
| Rules files are modular — read only relevant files | Smaller context than monolithic ASD document |
