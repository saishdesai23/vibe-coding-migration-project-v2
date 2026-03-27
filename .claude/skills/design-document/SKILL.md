---
name: design-document
description: >
  Generate a fully populated Design Document (DD) ready for code generation,
  by synthesising four inputs: an Architecture Standards Document, a
  Reverse-Engineered Analysis Document, a Technical Debt Document,
  and a source-code repository. Identifies the target technology language and
  stack from the ASD, then populates Design_Document_Template.md section by section.
  Trigger on phrases like "generate a design document", "create a DD",
  "build the design doc from the READ and ASD", "populate the DD template",
  "make this ready for code generation", or any request that combines an
  architecture standard with a READ and source code to produce an
  implementation-ready design blueprint.
---

# Design Document Generator

Produce a fully populated, implementation-ready Design Document by synthesising an Architecture Standards Document, a Reverse-Engineered Analysis Document, a Technical Debt Document, and a source-code repository. The output drives the next step: **code generation**.

## Invocation Format

```
/design-document <SourceRepo>, <Framework>
```

- **SourceRepo** = path to the source code directory. The directory name becomes the **System Name**.
- **Framework** = the target framework name (must match the ASD output, e.g., `React`, `Django`, `Spring`).

If either is missing from the invocation, ask the user before proceeding.

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   └── Design_Document_Template.md                           ← input template
├── execution_guides/
│   └── Design_Document_Guide.md                              ← extraction reference (read once upfront)
├── outputs/
│   ├── Reverse_Engineered_Analysis_Document_<SystemName>.md   ← input: READ
│   ├── Technical_Debt_Document_<SystemName>.md                ← input: TDD
│   ├── Architecture_Standards_Document_<Framework>.md         ← input: ASD
│   └── Design_Document_<SystemName>.md                        ← output written here
└── <SourceRepo>/                                              ← source repo to analyse
```

## Inputs

| # | Input | Path | Description |
|---|---|---|---|
| 1 | Architecture Standards Document | `outputs/Architecture_Standards_Document_<Framework>.md` | Defines the **target** technology, language, frameworks, folder structure, coding conventions, and quality gates. |
| 2 | Reverse-Engineered Analysis Document | `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` | Language-agnostic blueprint of the **source** system (entities, business rules, screens, operations, security, tests). |
| 3 | Technical Debt Document | `outputs/Technical_Debt_Document_<SystemName>.md` | Catalogued risks, anti-patterns, and defects found in the source codebase that must be addressed in the target. |
| 4 | Source repository | `<SourceRepo>/` path from invocation | Actual source code — used for spot-checks and cross-referencing. |
| 5 | Template | `templates/Design_Document_Template.md` | The Design Document template to populate. |
| 6 | Extraction guide | `execution_guides/Design_Document_Guide.md` | Per-section extraction instructions. **Read once in Step 1.** |

If any of inputs 1–4 are missing, ask the user to provide them before proceeding.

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
| Header | System name, source→target description, version, date, status | ASD, READ |
| §1 | Executive Summary: migration scope, tech stack decision table, top risks, migration philosophy, source→target glossary | READ (all layers), TDD, ASD |
| §2 (L1) | System Architecture: topology diagram, feature module breakdown, folder structure, env config, build architecture, dependencies | ASD, READ-L1 |
| §3 (L2) | Data Model: entity type definitions, enum/constant definitions, API DTO types, form state types, validation schemas | READ-L2, ASD, TDD |
| §4 (L3) | Component & Business Logic: component hierarchy, component specs, business rule implementations, design patterns, state management | READ-L3/L4, ASD |
| §5 (L4) | Routing & Interaction: route definitions, route protection, navigation graph, error boundaries, loading strategy | READ-L4, ASD |
| §6 (L5) | Service & API Layer: service catalogue, API endpoints, error handling, caching strategy | READ-L5, ASD |
| §7 (L6) | Security & Access Control: auth flow, role-permission matrix, security mitigations, input validation | READ-L6, TDD, ASD |
| §8 (L7) | Test Specification: unit tests, integration tests, E2E scenarios, mock factories, coverage thresholds, CI gates | READ-L7, ASD |
| Appendix A | Validation Checklist: one item per architectural decision confirming ASD alignment | All inputs |

---

## Global Rules (apply to every section)

| Rule | Requirement |
|---|---|
| **Technology source** | All library/framework/tool choices must come from the ASD. Never invent packages. |
| **READ traceability** | Every entity, rule, screen, and operation from the READ must appear in the DD. Use IDs (RULE-x, OP-xx, SCR-xx). |
| **TDD coverage** | Every Critical and High debt item must have an explicit mitigation (§7/L6 or §1 Executive Summary). |
| **Repo authority** | If the source repo contradicts the READ, trust the repo and note `[Source: repo — <file>]`. |
| **Citations** | Tag every non-trivial claim: `[Source: ASD-§<section>]`, `[Source: READ-L<N>]`, `[Source: TDD-D<N>]`, `[Source: repo-<file>]`. |
| **No open placeholders** | Replace every `[placeholder]` or mark it `[Not found in inputs]`. |

---

## Step-by-Step Process

### Step 1 — Load All References (once, in parallel)

Read these **in parallel** — they are independent inputs:

1. **ASD** — Read `outputs/Architecture_Standards_Document_<Framework>.md` in full. Extract the **Target Profile**:

| Field | Where to Find It |
|---|---|
| Primary language | Top-level language declaration or "Language Standards" section |
| UI framework / runtime | Framework selection table or "Tech Stack" section |
| Key libraries | Dependency tables, "Approved Packages" lists |
| Folder / module conventions | "Project Structure" or "Folder Standards" section |
| Naming conventions | "Naming Standards", "Code Style" sections |
| Testing framework & coverage | "Testing Standards" section |
| Linting / formatting rules | "Code Quality" or "CI/CD" section |
| Security requirements | "Security Standards" section |

2. **READ** — Read `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` in full. Note entity names, rule IDs (RULE-x), operation IDs (OP-xx), screen IDs (SCR-xx), role definitions.

3. **TDD** — Read `outputs/Technical_Debt_Document_<SystemName>.md` in full. Note each debt item ID, severity, and affected area.

4. **Extraction guide** — Read `execution_guides/Design_Document_Guide.md` in full. Retain in context — do **not** re-read per section.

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

1. **Header & Metadata** — project name, source→target description, version, date, status `Implementation-Ready`.

2. **§1 Executive Summary** —
   - Migration scope tables from READ INVENTORY
   - Tech stack decision table from ASD Target Profile
   - Top risks table from TDD (all Critical + all High; add Medium if Critical+High < 5)
   - Migration philosophy (Replicate / Redesign / Drop / New) from READ-L3, TDD, ASD
   - Source→target construct glossary from READ-L1, ASD, repo examples

3. **§2 (L1) System Architecture** —
   - Application topology (layers from ASD, map READ-L1 subsystems)
   - Feature module breakdown (READ-L1 subsystems → target module paths per ASD naming)
   - Folder structure (ASD conventions expanded with actual feature modules)
   - Environment config (ASD env conventions + repo `.env*` files)
   - Build & bundling (ASD build tool, transpiler, code-splitting, bundle-size limits)
   - Third-party dependencies (ASD-approved only, with version constraints)

4. **§3 (L2) Data Model** —
   - Target-language type definitions for every READ-L2 entity
   - Enum/constant definitions from READ-L2/L6
   - API DTO / request-response types
   - Form state types
   - Validation schemas (per ASD validation library)

5. **§4 (L3) Component & Business Logic** —
   - Component hierarchy mapping READ-L4 screens → target components
   - Component specification table (name, type, props, responsibilities, source mapping)
   - Business rule implementations (every READ-L3 rule, rewritten in target idioms)
   - Design patterns applied
   - State management strategy

6. **§5 (L4) Routing & Interaction** —
   - Route definitions (one per READ-L4 screen)
   - Route protection levels
   - Navigation graph
   - Error boundary placement
   - Loading / Suspense strategy

7. **§6 (L5) Service & API Layer** —
   - Service hook/client catalogue (one per READ-L5 operation group)
   - API endpoint definitions
   - Error handling strategy
   - Caching strategy

8. **§7 (L6) Security & Access Control** —
   - Authentication flow (addressing TDD auth debts)
   - Role-permission matrix from READ-L6
   - Security mitigations for every Critical/High TDD item
   - Input validation strategy

9. **§8 (L7) Test Specification** —
   - Unit test cases for every component and hook
   - Integration test scenarios (Given/When/Then) for every READ-L4 screen flow
   - E2E scenarios for critical paths
   - Mock data factories
   - Coverage thresholds from ASD
   - CI gate configuration

10. **Appendix A — Validation Checklist** — one item per architectural decision confirming ASD alignment.

### Step 4 — Quality Gate Pass

Before writing, verify:

| Gate | Check |
|---|---|
| Technology alignment | Every library and pattern matches the ASD |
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

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| Read extraction guide once (Step 1), not per-section | ~10 file reads eliminated |
| Parallel reads of ASD, READ, TDD, guide in Step 1 | Faster input loading, no sequential bottleneck |
| Template as section checklist, not full carry | ~400+ lines freed from working context |
| Lightweight repo spot-check instead of full `find` scan | 50-90% fewer tokens on file listing |
| Global rules inlined in SKILL.md | No need to reference guide for rules already stated |
| No redundant READ verification scan | READ trusted as authoritative unless contradicted |
