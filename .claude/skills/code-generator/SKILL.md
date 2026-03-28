---
name: code-generator
description: >
  Generate a fully working code repository from a Design Document and coding
  standards rules. Invoked as:
  /code-generator <System Name>, <Framework>, <Language>
  Reads outputs/Design_Document_<System Name>.md, coding standards rules from
  .claude/rules/<role>/, and execution_guides/Code_guide.md.
  Produces a repo named <System Name>_<Framework>. Use this skill whenever the user
  wants to generate code, create a repository, scaffold a project, or produce a working
  codebase from a design document. Trigger on phrases like "generate code from the
  design doc", "create the repo", "build the app", "run code-generator", or any request
  to produce source code from a DD.
---

# Code Generator

Generate a complete, working code repository from a Design Document and coding standards rules.

**Invocation format:** `/code-generator <System Name>, <Framework>, <Language>`

Example: `/code-generator Accounting-Basic, React, TypeScript`

All three parameters are **required**. If any is missing, ask the user before proceeding.

---

## Rules Resolution

The Framework and Language determine which coding standards rules directory to load:

| Framework | Language | Role | Rules Directory |
|---|---|---|---|
| React | TypeScript | frontend | `.claude/rules/frontend/` |
| Vue | TypeScript | frontend | `.claude/rules/frontend/` |
| Angular | TypeScript | frontend | `.claude/rules/frontend/` |
| Django | Python | backend | `.claude/rules/backend/` |
| Spring | Java | backend | `.claude/rules/backend/` |
| .NET | C# | backend | `.claude/rules/backend/` |
| Next.js | TypeScript | fullstack | `.claude/rules/fullstack/` |

If the resolved rules directory does not exist, fall back to generic patterns from `references/REFERENCE.md` and `execution_guides/Code_guide.md` only. Inform the user that coding standards for the requested stack have not been authored yet.

---

## Inputs

| Input | Source | Description |
|---|---|---|
| System Name | User argument (1st) | Name of the system, e.g. `Accounting-Basic` |
| Framework | User argument (2nd) | Target framework, e.g. `React`, `FastAPI`, `Spring` |
| Language | User argument (3rd) | Target language, e.g. `TypeScript`, `Python`, `Java` |
| Design Document | `outputs/Design_Document_<System Name>.md` | The DD file to implement |
| Coding Standards Rules | `.claude/rules/<role>/` (resolved from Framework + Language) | Pre-authored target technology standards: project structure, coding conventions, component patterns, state management, routing, data fetching, security, testing, styling, anti-patterns |
| Code Guide | `execution_guides/Code_guide.md` | Per-language implementation patterns (fallback when rules don't cover a topic) |

Parse the three arguments from the user's invocation string by splitting on comma.
Trim whitespace from all values.

If `outputs/Design_Document_<System Name>.md` does not exist, stop and tell the
user the expected path. Do not search for alternatives.

### Input Precedence

When the coding standards rules exist for the target stack:
- **Rules take precedence** over `references/REFERENCE.md` and `execution_guides/Code_guide.md` for: project structure, naming conventions, component patterns, state management, routing, data fetching, security, testing, and styling.
- **Code Guide is the fallback** for language-specific patterns not covered by the rules (e.g., lower-level compilation details, Layer 5 persistence patterns).
- **DD is the specification** — it defines what to build. Rules define how to build it.

---

## Reference Files

When rules exist, read the rules directory first. Then read only the **target-language section** from fallback files for any gaps.

| File | When to read | What to extract |
|---|---|---|
| `.claude/rules/<role>/` | Always (if exists) | All sub-directories: coding-standards, architecture-standards, styling-guide, anti-patterns |
| `references/REFERENCE.md` | Fallback — only if rules don't define project structure | The scaffold block for the target language only |
| `execution_guides/Code_guide.md` | Fallback — only for layer patterns not covered by rules | The layer patterns for the target language only |

**Reading strategy for rules:** Read `README.md` first, then read files relevant to code generation:
- `architecture-standards/project-structure.md` — folder layout, file naming
- `coding-standards/typescript.md` (or language-specific) — type system, naming, imports
- `coding-standards/react-components.md` — component declaration patterns
- `coding-standards/hooks.md` — custom hook patterns
- `coding-standards/state-management.md` — state management decisions
- `coding-standards/error-handling.md` — error boundary, API error patterns
- `architecture-standards/routing.md` — route configuration
- `architecture-standards/data-fetching.md` — API client, TanStack Query patterns
- `architecture-standards/security.md` — auth flow, RBAC patterns
- `architecture-standards/ci-cd.md` — ESLint, Prettier config, dependencies, versions
- `styling-guide/css-methodology.md` — CSS approach
- `styling-guide/design-tokens.md` — design tokens
- `anti-patterns/*.md` — patterns to avoid during implementation

---

## Step-by-Step Process

### Step 1 — Resolve Paths and Create Output Directory

1. Derive all paths from the three user arguments:
   ```
   SYSTEM_NAME  = <first argument>            # e.g. Accounting-Basic
   FRAMEWORK    = <second argument>            # e.g. React
   LANGUAGE     = <third argument>             # e.g. TypeScript
   DD_PATH      = outputs/Design_Document_<SYSTEM_NAME>.md
   MAIN_DIR     = <project root>               # directory containing outputs/
   OUTPUT_REPO  = <SYSTEM_NAME>_<FRAMEWORK>    # e.g. Accounting-Basic_React
   OUTPUT_DIR   = <MAIN_DIR>/<OUTPUT_REPO>
   RULES_DIR    = .claude/rules/<role>/        # resolved via Rules Resolution table
   ```

2. Verify the DD exists:
   ```bash
   ls "$DD_PATH"
   ```
   If missing, stop and report the expected path.

3. Check if rules directory exists:
   ```bash
   ls "$RULES_DIR"
   ```
   If missing, warn user and proceed with Code Guide fallback only.

4. Create the output directory:
   ```bash
   mkdir -p "$OUTPUT_DIR"
   ```

---

### Step 2 — Parse the Design Document and Load Rules

**Read in parallel:**

1. **DD** — Read the DD and extract:

   | Field | Where to find it |
   |---|---|
   | **System name** | Document title or metadata header |
   | **Target language** | Section 1 (System Overview) -> "Implementation Language" or "Technology Stack" |
   | **Architecture style** | Section 1 -> "Recommended Architecture" |
   | **Entities / data models** | Section 3 (Data Model / L2) |
   | **Business rules** | Section 4 (Business Logic / L3) |
   | **Screens / API endpoints** | Section 5 (Routing / L4) or Section 6 (Service Layer / L5) |
   | **Auth & roles** | Section 7 (Security / L6) |
   | **Test cases** | Section 8 (Testing / L7) |

2. **Coding Standards Rules** — If `RULES_DIR` exists, read the relevant files (see Reference Files section above). Extract the **Implementation Profile**:

   | Field | Rules File |
   |---|---|
   | Project structure & folder layout | `architecture-standards/project-structure.md` |
   | Component patterns | `coding-standards/react-components.md` |
   | Hook patterns | `coding-standards/hooks.md` |
   | State management approach | `coding-standards/state-management.md` |
   | Routing patterns | `architecture-standards/routing.md` |
   | Data fetching patterns | `architecture-standards/data-fetching.md` |
   | Error handling patterns | `coding-standards/error-handling.md` |
   | Security patterns | `architecture-standards/security.md` |
   | Type system & naming | `coding-standards/typescript.md` |
   | Styling approach | `styling-guide/css-methodology.md` |
   | Dependencies & versions | `architecture-standards/ci-cd.md` |
   | Anti-patterns to avoid | `anti-patterns/*.md` |

3. **Code Guide** — Read ONLY the matching language section from `execution_guides/Code_guide.md` for any patterns not covered by rules.

4. **Scaffold Reference** — If rules define project structure, skip `references/REFERENCE.md`. Otherwise, read only the matching language scaffold.

---

### Step 3 — Scaffold the Output Repository

**When rules exist (preferred):**

1. Use the folder layout from `architecture-standards/project-structure.md` as the canonical structure.
2. Use dependency versions from `architecture-standards/ci-cd.md` for the package manifest.
3. Use TypeScript config from `coding-standards/typescript.md` for `tsconfig.json`.
4. Use ESLint/Prettier config from `architecture-standards/ci-cd.md`.
5. Use styling setup from `styling-guide/css-methodology.md` and `styling-guide/design-tokens.md`.

**When rules don't exist (fallback):**

1. Apply the canonical scaffold for the detected language from `references/REFERENCE.md`.

**Always create:**
- Standard folder layout (from rules or REFERENCE.md)
- Package manifest with correct dependencies and versions
- `.gitignore` appropriate to the language
- `README.md` with project name, purpose (from DD summary), and setup instructions
- `.env.example` with placeholder keys
- Linter/formatter configuration (from rules if available)

2. **Do NOT git init or commit yet.** All git operations happen once at the end (Step 6).

---

### Step 4 — Implement Layer by Layer

Work through the DD in layer order. When rules exist, **prefer rules-defined patterns over Code Guide patterns**. Consult `anti-patterns/*.md` to avoid documented anti-patterns.

**Batch file creation:** For each layer, create all files for that layer before
moving to the next. Use parallel tool calls where files are independent.

#### Layer 2 — Data Models
- One file per entity in the appropriate model/entity folder.
- **With rules:** Use type system patterns from `coding-standards/typescript.md` (prefer `interface` over `type` for objects, use branded types for IDs, use Zod for runtime validation).
- **Without rules:** Use the canonical type mapping from the DD per language.
- Add schema migration files if the language ecosystem uses them.

#### Layer 3 — Business Logic
- Implement each business rule as a function/method in a `services/` or `domain/` module.
- Preserve rule identifiers from the DD as code comments (`// RULE-01: ...`).
- **With rules:** Follow `coding-standards/hooks.md` for custom hook patterns, `coding-standards/state-management.md` for state decisions (TanStack Query for server state, Zustand for global, React Hook Form + Zod for forms).
- **Anti-pattern check:** Verify no implementation matches patterns in `anti-patterns/*.md` (e.g., no `useEffect` for derived state, no prop drilling through 3+ levels).
- Implement state-machine transitions where described.

#### Layer 4 — API / UI Layer
- **With rules (frontend):** Follow `coding-standards/react-components.md` for component structure (function components, destructured props, composition over configuration), `architecture-standards/routing.md` for route configuration (React Router v7, lazy loading, auth guards).
- **Without rules (REST API):** One router/controller file per resource group per Code Guide.
- Map every DD operation (`OP-xx`) to a concrete handler function.
- Map every DD screen (`SCR-xx`) to a concrete component.

#### Layer 5 — Service & Data Fetching
- **With rules:** Follow `architecture-standards/data-fetching.md` for API client setup, TanStack Query hooks, query key factories, mutation with cache invalidation.
- **Without rules:** One repository/DAO class per entity per Code Guide.
- Implement every operation listed in the DD's service layer.
- Use a stub/in-memory implementation if no specific DB is named.

#### Layer 6 — Auth & Security
- **With rules:** Follow `architecture-standards/security.md` for token storage (httpOnly cookies or in-memory), auth flow, RBAC patterns (`Can` component, `hasPermission` utility), XSS prevention, CSP headers.
- **Without rules:** Implement role-based guards as described in the DD's access-control matrix per Code Guide.
- Add middleware / decorators for auth flows described in the pseudocode.
- Redact or stub sensitive values — never hard-code secrets.

#### Layer 7 — Tests (Deferred to Phase 3)
- **Do not implement test cases.** The tester agent (Phase 3) handles this.
- Create the language-standard test folder structure.
- **With rules:** Set up test infrastructure per `coding-standards/testing.md` (Vitest config, RTL setup, MSW server, test utilities with providers).
- Add a single placeholder README in the test folder:
  ```
  # Tests
  Tests for this repository are generated by the tester agent (Phase 3).
  Run the test-generator skill to populate this directory.
  ```

#### Styling (Frontend only, when rules exist)
- Set up CSS Modules structure per `styling-guide/css-methodology.md`.
- Create global styles with design tokens per `styling-guide/design-tokens.md`.
- Add responsive design utilities per `styling-guide/responsive-design.md`.
- Add accessibility utilities (sr-only class, skip link) per `styling-guide/accessibility.md`.

---

### Step 5 — Final Wiring and Verification

1. Wire all layers together at the entry point (`main.*`, `app.*`, `index.*`).
2. **With rules:** Verify the entry point follows rules patterns (e.g., providers wrapping, router setup per `architecture-standards/routing.md`).
3. Run the syntax / compile check for the target language ONLY:

   | Language | Command |
   |---|---|
   | Python | `python -m py_compile $(find src -name "*.py")` |
   | TypeScript | `npx tsc --noEmit` |
   | Go | `go build ./...` |
   | Java | `mvn compile -q` |
   | C# | `dotnet build --no-restore` |
   | Rust | `cargo check` |

4. **Do not run tests.** Test generation is handled by Phase 3.
5. If the compile check fails, fix errors. **Retry up to 3 times.**
   After 3 failed cycles, mark failing files with
   `TODO(DD): compilation error — <error message>` and proceed to Step 6.

---

### Step 6 — Git Init, Commit, and Summarise

1. Single commit containing all generated code:
   ```bash
   cd "$OUTPUT_DIR"
   git init
   git add -A
   git commit -m "feat: generate <SYSTEM_NAME>_<FRAMEWORK> from Design Document"
   ```

2. Print a summary table:

   | Layer | Files created | Status | Standards Source |
   |---|---|---|---|
   | Scaffold | manifest, .gitignore, README, configs | done | Rules / REFERENCE.md |
   | Data Models | ... | done / partial | Rules / Code Guide |
   | Business Logic | ... | done / partial | Rules / Code Guide |
   | API/UI | ... | done / partial | Rules / Code Guide |
   | Service/Data Fetching | ... | done / partial | Rules / Code Guide |
   | Auth/Security | ... | done / partial | Rules / Code Guide |
   | Styling | ... | done / N/A | Rules (if frontend) |
   | Tests | test folder + infrastructure | deferred to Phase 3 | Rules / Code Guide |

   Flag any DD sections that were absent or ambiguous and explain what was
   stubbed and why. List any remaining compilation errors.

### Step 7 — Post-Commit Verification

After committing the generated code, perform the following verification checks:

1. **Repo existence check** — Confirm the output directory exists and contains source files:
   ```bash
   ls "$OUTPUT_DIR/src/" | head -20
   ```

2. **Truncation detection** — For each generated source file, read the last 5 lines. Verify no file ends mid-function, mid-class, or with an unclosed brace/bracket. If any file is truncated, re-generate the incomplete portion and amend.

3. **File completeness** — Compare the list of files created against the DD's component catalogue and feature module breakdown. Every DD component must map to at least one generated file. Report any DD components with no corresponding source file.

4. **TODO/stub scan** — Search all generated files for `TODO(DD):`, `// TODO`, `/* TODO */`, or `FIXME` markers. List them in the summary. More than 5 stubs indicates incomplete generation — revisit the DD sections and fill in the gaps.

5. **Anti-pattern scan** — If rules exist, spot-check 3–5 generated files against `anti-patterns/*.md` to verify no documented anti-pattern was introduced (e.g., `useEffect` for derived state, index as key in lists, `any` type usage, layer-first file organization).

6. **Syntax/compile re-check** — Run the language-appropriate syntax check one final time on the full repo to catch any issues introduced during fix-up.

**Gate:** If truncation is detected in any file, or if any DD component has no corresponding source file, fix the issue before presenting results. Do not present a repo with truncated files as final output.

---

## Quality Bar

The generated repo must satisfy:

- Compiles / passes syntax check with zero errors
- All entity names match the DD exactly
- Every `OP-xx` from the DD has a corresponding function
- Every `SCR-xx` from the DD has a corresponding component/screen
- Every business rule has a corresponding `RULE-xx` comment
- README explains how to run the project from scratch
- No hard-coded secrets or credentials
- **When rules exist:** Project structure matches `architecture-standards/project-structure.md`, component patterns follow `coding-standards/`, no documented anti-patterns introduced
- **When rules exist:** Dependencies and versions match `architecture-standards/ci-cd.md`

---

## Deprecated ASD Approach

The previous approach relied solely on the DD (which had been generated from an ASD) for all technology decisions. The new approach directly reads the coding standards rules for implementation patterns, making the generated code more consistent with the pre-authored standards. The `arch-standard-doc` skill is retained as a deprecated fallback.

---

## Edge Cases

| Situation | Action |
|---|---|
| DD has no language specified | Use the Language argument; if still ambiguous, ask user |
| Rules directory does not exist | Warn user; fall back to Code Guide + REFERENCE.md patterns |
| Multiple source languages in DD | Use the primary runtime; note others in README |
| Output directory already exists | Warn user; ask to overwrite or pick a new name |
| DD section is missing or empty | Stub the layer with `TODO(DD):` comments; flag in summary |
| Compilation fails after 3 retries | Mark with `TODO(DD): compilation error` and proceed |
| Rules conflict with DD | DD is the specification (what to build); rules define how. If a rules pattern contradicts a DD-specified approach, follow the DD and note the conflict |
