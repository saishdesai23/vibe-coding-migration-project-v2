---
name: test-generator
description: >
  Generate comprehensive unit and integration tests for a codebase produced by
  the code-generator skill. Detects the target language and test framework from
  the repo manifest, loads coding standards rules for test patterns, scans for
  testable units, creates test infrastructure, writes tests category-by-category,
  runs them, and produces a populated Test Report. Use this skill whenever the user
  wants to generate tests, create test cases, add test coverage, write unit tests,
  write integration tests, or run the test generator on a code-generator output.
  Trigger on phrases like "generate tests", "create test cases", "add test coverage",
  "write tests for this repo", "run test-generator", or any request to produce tests
  for a code-generator output.
---

# Test Generator

Generate comprehensive unit and integration tests for a codebase produced by the
code-generator skill. Detects the target language and test framework from the repo
manifest, loads coding standards rules for test patterns, then produces a structured
Test Report.

**Invocation format:** `/test-generator <System Name>, <Framework>, <Language>`

Example: `/test-generator Accounting-Basic, React, TypeScript`

All three parameters are **required**. If any is missing, ask the user before proceeding.

---

## Rules Resolution

| Framework | Language | Role | Rules Directory |
|---|---|---|---|
| React | TypeScript | frontend | `.claude/rules/frontend/` |
| Vue | TypeScript | frontend | `.claude/rules/frontend/` |
| Angular | TypeScript | frontend | `.claude/rules/frontend/` |
| Django | Python | backend | `.claude/rules/backend/` |
| Spring | Java | backend | `.claude/rules/backend/` |
| .NET | C# | backend | `.claude/rules/backend/` |
| Next.js | TypeScript | fullstack | `.claude/rules/fullstack/` |

If the resolved rules directory does not exist, fall back to `execution_guides/Test_guide.md` only.

---

## Directory Layout

```
<ProjectRoot>/
├── .claude/
│   └── rules/
│       └── <role>/                                        ← input: coding standards rules
│           ├── coding-standards/
│           │   └── testing.md                             ← primary: test stack, patterns, coverage thresholds
│           ├── architecture-standards/
│           │   └── ci-cd.md                               ← CI gate configuration
│           └── anti-patterns/                             ← patterns to avoid in tests
├── outputs/
│   ├── Design_Document_<System Name>.md                   ← input: DD for test mapping
│   └── Test_Report_<System Name>_<Framework>.md           ← output: populated report
├── templates/
│   └── Test_template.md                                   ← input: report template to populate
├── execution_guides/
│   └── Test_guide.md                                      ← input: per-language test patterns (fallback)
└── <System Name>_<Framework>/                             ← input/output: generated repo
    ├── src/                                               ← source code to test
    ├── tests/                                             ← output: generated test files
    │   ├── helpers/                                       ← output: shared test infrastructure
    │   ├── unit/                                          ← output: unit tests
    │   └── integration/                                   ← output: integration tests
    └── <manifest>                                         ← package.json, pyproject.toml, etc.
```

---

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | Generated repo | `<System Name>_<Framework>/` | Yes | Repo produced by the code-generator skill |
| 2 | Design Document | `outputs/Design_Document_<System Name>.md` | Yes* | DD for mapping test IDs (UT-xx, IT-xx) to generated tests |
| 3 | Coding Standards Rules | `.claude/rules/<role>/` (resolved from Framework + Language) | Yes | Pre-authored testing standards, coverage thresholds, infrastructure patterns, and anti-patterns. **Primary reference for test patterns when available.** |
| 4 | Report Template | `templates/Test_template.md` | Yes | Template to populate with test results |
| 5 | Test Guide | `execution_guides/Test_guide.md` | Yes | Per-language test patterns. **Fallback when rules don't cover a topic. Read only the detected language section.** |

**Note:** DD is optional — skill proceeds without it and marks DD mapping sections "N/A" if missing.

### Input Precedence

When coding standards rules exist:
- **Rules `coding-standards/testing.md`** is the primary reference for: test stack, test file organization, query priorities, assertion patterns, mocking strategy, coverage thresholds, test writing rules.
- **Rules `anti-patterns/`** defines patterns to avoid in test code.
- **Test Guide** is the fallback for: language-specific commands, dependency installation, compile verification, and per-language infrastructure that rules don't cover.
- **DD** is the specification — it defines what to test (entities, rules, screens, operations).

---

## Output

| Output | Path | Description |
|---|---|---|
| Test Report | `outputs/Test_Report_<System Name>_<Framework>.md` | Populated report template with all results |
| Test infrastructure | `<System Name>_<Framework>/tests/helpers/` | Shared helpers, factories, mocks |
| Unit tests | `<System Name>_<Framework>/tests/unit/` (or co-located) | All unit test files |
| Integration tests | `<System Name>_<Framework>/tests/integration/` | All integration test files |

---

## Language & Test Framework Detection

Detect the language and test framework from the repo manifest. **Load detection tables,
folder conventions, and all per-language commands from** `execution_guides/Test_guide.md` —
**read only the section matching the detected language.**

When rules exist, the test framework and configuration are confirmed from `coding-standards/testing.md` (e.g., Vitest + RTL + MSW + Playwright for React/TypeScript).

---

## Test Categories (Language-Agnostic)

Tests map to DD layers. Work through categories in this order (dependencies flow downward):

| Order | Category | DD Layer | What to test | Depends on |
|---|---|---|---|---|
| 1 | Cat 1 — Data Models | Layer 2 | Entity creation, field validation, type constraints, serialisation | Nothing |
| 2 | Cat 2 — Business Logic | Layer 3 | Each RULE-xx: input validation, state transitions, domain errors | Cat 1 (model factories) |
| 3 | Cat 3 — Persistence | Layer 5 | Repository CRUD: create, read, update, delete per entity | Cat 1 (model factories) |
| 4 | Cat 4 — Auth & Security | Layer 6 | Role guards, access control, credential handling | Cat 1 |
| 5 | Cat 5 — API / UI / CLI Handlers | Layer 4 | Each OP-xx/SCR-xx: request/response, validation, error codes | Cat 2, Cat 3 (mocked) |
| 6 | Cat 6 — Integration | Cross-layer | End-to-end flows: handler → service → repository → response | All above |

**Skip rules:**
- If a source file for a test category does not exist in the repo, skip it and
  record as "Source not found" in the report.
- If a pre-existing test already covers a test case, skip it and record as
  "Pre-existing" in the report.
- If a test cannot be made to pass after 2 fix attempts, skip it with `@skip` /
  `pytest.mark.skip` / `@Disabled` and record the error in the report.

---

## Step-by-Step Process

### Step 1 — Detect Language, Load Rules & Validate Environment

1. Identify the language and test framework from the manifest:
   ```bash
   ls <repo>/package.json <repo>/tsconfig.json <repo>/pyproject.toml <repo>/pom.xml <repo>/*.csproj <repo>/go.mod <repo>/Cargo.toml 2>/dev/null
   ```

2. **Load coding standards rules** — If `.claude/rules/<role>/` exists, read:
   - `coding-standards/testing.md` — test stack, file organization, query priority (RTL), assertion patterns, mocking strategy (MSW), coverage thresholds, test writing rules
   - `anti-patterns/react-anti-patterns.md` (or framework-specific) — testing anti-patterns to avoid
   - `anti-patterns/typescript-anti-patterns.md` (or language-specific) — language anti-patterns in test code
   - `anti-patterns/architecture-anti-patterns.md` — architectural testing anti-patterns (module mocking vs network mocking, testing implementation details)

   Extract the **Test Profile**:
   | Field | Rules File |
   |---|---|
   | Test runner & assertion library | `coding-standards/testing.md` (e.g., Vitest) |
   | Component testing library | `coding-standards/testing.md` (e.g., RTL) |
   | API mocking strategy | `coding-standards/testing.md` (e.g., MSW at network level) |
   | E2E framework | `coding-standards/testing.md` (e.g., Playwright) |
   | User interaction simulation | `coding-standards/testing.md` (e.g., userEvent over fireEvent) |
   | Query priority | `coding-standards/testing.md` (e.g., getByRole > getByLabelText > getByText > getByTestId) |
   | Coverage thresholds | `coding-standards/testing.md` (e.g., 80% branches/functions/lines/statements) |
   | Test writing rules | `coding-standards/testing.md` (e.g., test behavior not implementation, no snapshot tests) |
   | Testing anti-patterns | `anti-patterns/*.md` (e.g., module-level mocking instead of MSW, testing implementation details) |

3. Read `execution_guides/Test_guide.md` — **only the section matching the detected language.** Extract the dependency check, install command, test runner verification command, infrastructure file list, compile command, per-category test command, coverage command, and skip mechanism.

4. Confirm dependencies are installed using the guide's check/install commands.

5. Confirm the test runner works using the guide's verification command.

6. Record pre-existing test counts for the report.

---

### Step 2 — Scan & Classify Testable Units

1. List all source files using the glob pattern from the guide's detected language section.

2. For each file, identify exported functions, classes, methods, and public interfaces.

3. List all existing test files.

4. Produce a gap analysis: which testable units have no corresponding test.
   Record this for the report.

---

### Step 3 — Create Test Infrastructure

Create shared test helpers appropriate to the detected language.

**When rules exist (preferred):**

Follow `coding-standards/testing.md` for infrastructure patterns. For React/TypeScript:
- **Test setup** (`src/test/setup.ts`): `@testing-library/jest-dom/vitest`, RTL cleanup, MSW server lifecycle
- **MSW handlers** (`src/test/mocks/handlers.ts`, `src/test/mocks/server.ts`): network-level API mocking
- **Render utilities** (`src/test/utils.tsx`): `renderWithProviders` wrapping QueryClientProvider + MemoryRouter
- **Factories** (`src/test/factories.ts`): one factory per entity with `overrides` parameter
- **Vitest config** (`vitest.config.ts`): jsdom environment, setup files, coverage thresholds from rules

**When rules don't exist (fallback):**

Use generic infrastructure from `execution_guides/Test_guide.md`:

| Purpose | Description |
|---|---|
| Factory functions | One factory per entity that returns valid default instances with optional overrides |
| Mock/stub helpers | API mock utilities, database stub helpers, or test doubles |
| Test configuration | Shared setup/teardown, test-specific config loading |

**Language-specific infrastructure and compile verification:** see `execution_guides/Test_guide.md` — detected language section.

---

### Step 4 — Generate Tests Category by Category

Work through the six categories in order. For each category:

1. **Read** the DD layer corresponding to this category to extract test targets
   (RULE-xx, OP-xx, SCR-xx, entity names).
2. **Read** the source file being tested to understand its exact API.
3. **Write** the test file at the language-appropriate location, following rules-defined patterns when available.
4. **Run** tests after each category using the per-category test command from the guide.
5. **Fix** any failures before moving to the next category (max 2 fix attempts).
6. **Record** results: test ID, file created, cases count, pass/fail.

#### Rules-Based Test Patterns (when rules exist)

When coding standards rules exist, apply these patterns across all categories:

- **Use `userEvent` over `fireEvent`** for user interaction simulation (per `coding-standards/testing.md`)
- **Use RTL query priority**: `getByRole` > `getByLabelText` > `getByText` > `getByTestId` (per `coding-standards/testing.md`)
- **Mock at the network level with MSW**, not at the module level (per `coding-standards/testing.md` and `anti-patterns/architecture-anti-patterns.md`)
- **Test behavior, not implementation** — assert what the user sees, not internal state (per `coding-standards/testing.md`)
- **No snapshot tests for components** (per `coding-standards/testing.md`)
- **Every test must be independent** — no shared mutable state (per `coding-standards/testing.md`)
- **Meaningful test names** — describe scenario and expected outcome (per `coding-standards/testing.md`)
- **No `data-testid` for accessible elements** — use role queries first (per `coding-standards/testing.md`)

#### Category Details

**Cat 1 — Data Models (Layer 2):**
- Test entity creation with valid data
- Test field validation and type constraints
- Test serialisation / deserialisation (JSON round-trip)
- Test default values and factory functions
- **With rules:** Use Zod schema validation tests if schemas are present

**Cat 2 — Business Logic (Layer 3):**
- One test group per RULE-xx from the DD
- Test valid inputs produce expected outputs
- Test invalid inputs produce expected domain errors
- Test state transitions (if applicable)
- Add comment citing rule: `// DD Rule: RULE-01` or `# DD Rule: RULE-01`
- **With rules:** Test custom hooks with `renderHook` and `waitFor` (per `coding-standards/testing.md`)

**Cat 3 — Persistence / Data Fetching (Layer 5):**
- **With rules (frontend):** Test TanStack Query hooks with `renderHook`, QueryClient wrapper, and MSW handlers (per `architecture-standards/data-fetching.md` patterns)
- **Without rules:** Test each repository operation (create, read, update, delete)
- Test not-found / empty-result scenarios
- One test group per entity service/repository

**Cat 4 — Auth & Security (Layer 6):**
- Test role guard accepts correct roles
- Test role guard rejects incorrect roles
- Test unauthenticated access is denied
- Test sensitive data handling (hashing, redaction)
- **With rules:** Test auth patterns per `architecture-standards/security.md` (RBAC `Can` component, permission checks)

**Cat 5 — API / UI / CLI Handlers (Layer 4):**
- One test group per OP-xx / SCR-xx from the DD
- Test happy path: correct request → correct response / correct render
- Test validation: invalid input → appropriate error
- Test auth: protected endpoints/routes reject unauthenticated requests
- **With rules (frontend):** Use `renderWithProviders`, `screen` queries, `userEvent` interactions, `waitFor` for async (per `coding-standards/testing.md`)
- **Without rules:** Mock service layer (don't test through to persistence)

**Cat 6 — Integration (Cross-layer):**
- Test complete flows: request → handler → service → repository → response
- Test error propagation across layers
- Use minimal mocking (only external dependencies — use MSW when rules exist)
- Map to DD integration test IDs (IT-xx) if available

---

### Step 5 — Run Full Suite

1. Run the complete test suite with coverage using the command from the guide's detected language section.

2. If coverage tooling requires an additional package, install it using the guide's coverage install command.

3. **When rules exist:** Verify coverage meets rules-defined thresholds (from `coding-standards/testing.md`).

4. Record:
   - Total test files and test cases
   - Passing / Failing / Skipped counts
   - Execution time
   - Per-module coverage percentages (if coverage available)

---

### Step 6 — Map DD Test Specifications

If the Design Document is available at `outputs/Design_Document_<System Name>.md`:

1. Read DD test sections — look for unit test IDs (UT-xx) and integration test IDs (IT-xx).
2. For each DD test ID, find the corresponding generated test and record the mapping.
3. Mark unmapped DD tests as "Not covered" in the report.

If no DD is provided, mark Section 4 of the report as "N/A — no Design Document provided."

---

### Step 7 — Populate Report Template

1. Read `templates/Test_template.md`.
2. Fill in every `{{placeholder}}` with gathered data:
   - Section 1: Repository metrics from Step 2
   - Section 2: Per-category test tables from Step 4
   - Section 3: Business rule coverage (RULE-xx mapped to test IDs)
   - Section 4: DD test specification mapping from Step 6
   - Section 5: Execution results from Step 5
   - Section 6: Gap analysis (untested units, partial coverage)
   - Section 7: Actionable recommendations
   - Section 8: File tree of all created test files

3. Save the populated report as:
   ```
   outputs/Test_Report_<System Name>_<Framework>.md
   ```
   ```bash
   mkdir -p outputs
   ```

   If the calling agent provided an explicit output path, use that instead.

### Step 8 — Post-Write Verification

After writing the test report and all test files, perform the following verification checks:

1. **Report existence check** — Confirm the test report file exists and is non-empty.

2. **Truncation detection** — Read the last 10 lines of the test report. Verify it ends with a complete section. If the file ends abruptly, re-generate the truncated section and append it.

3. **Test file completeness** — For each generated test file, read the last 5 lines. Verify no file ends mid-function or with an unclosed block. If any test file is truncated, re-generate the incomplete portion.

4. **Placeholder scan** — Search the test report for any remaining `{{placeholder}}` markers.

5. **Test count reconciliation** — Compare the total test count reported in the summary against the actual number of test calls found in test files. If the counts diverge by more than 10%, investigate and correct the report.

6. **All tests still pass** — Run the full test suite one final time to confirm no regressions were introduced during fix-ups.

7. **Anti-pattern scan** (when rules exist) — Spot-check 3–5 test files against `anti-patterns/*.md` to verify no testing anti-patterns were introduced (e.g., module-level mocking instead of MSW, snapshot tests, testing implementation details, `data-testid` where role query works).

**Gate:** If truncation is detected in any file, or if test counts don't reconcile, fix the issue before presenting results.

---

### Step 9 — Print Summary to Console

```
====================================================
  TEST GENERATOR — <System Name>_<Framework>
====================================================
  Date:           <date>
  Language:       <detected language>
  Test Framework: <detected framework>
  Rules:          .claude/rules/<role>/ (present / not found)
  Design Doc:     Design_Document_<System Name>

  RESULTS
  ──────────────────────────────────────────────────
  Source files scanned       <n>
  Testable units identified  <n>
  Pre-existing tests         <n>
  New tests created          <n>
  ──────────────────────────────────────────────────
  Total test cases           <n>
  Passing                    <n>
  Failing                    <n>
  Skipped                    <n>
  Coverage                   <n>%
  ──────────────────────────────────────────────────

  Report: outputs/Test_Report_<System Name>_<Framework>.md
====================================================
```

---

## Quality Rules

1. **Every test must pass** — Do not leave failing tests in the final suite.
   If a test cannot be fixed after 2 attempts, skip it with the language's skip
   mechanism and document the reason in the report.

2. **No test data in source code** — All mock data goes through factory functions
   in the test helpers. Never hard-code entity objects directly in test files.

3. **Cite DD test IDs** — Where a generated test corresponds to a DD test
   specification, add a comment: `// DD Test: UT-06` or `# DD Test: IT-01`.

4. **Cite DD rule IDs** — Where a test verifies a business rule, add a comment:
   `// DD Rule: RULE-01` or `# DD Rule: RULE-01`.

5. **One assertion focus per test** — Each test function tests one behaviour.
   Multiple assertions are acceptable only when they verify the same behaviour
   from different angles.

6. **No test interdependence** — Tests must not depend on execution order. Use
   setup/teardown hooks for setup, not shared mutable state across tests.

7. **Mock at the boundary** — Mock external dependencies (APIs, databases, file
   systems), not internal functions. **When rules exist:** use MSW for network-level
   mocking, not `vi.mock()` for module-level mocking (per `coding-standards/testing.md`
   and `anti-patterns/architecture-anti-patterns.md`).

8. **Follow rules query priority** (when rules exist) — Use `getByRole` before
   `getByText` before `getByTestId` (per `coding-standards/testing.md`).

9. **No snapshot tests** (when rules exist) — Test behavior via assertions, not
   DOM snapshots (per `coding-standards/testing.md`).

---

## Edge Cases

| Situation | Action |
|---|---|
| Rules directory not found | Warn user; fall back to Test Guide patterns only; note in report |
| Repo manifest not found | Ask user for the language and test framework |
| Test framework not installed | Install it per Test Guide commands |
| `npm install` / `pip install` fails | Report blocker; stop execution and ask user to resolve |
| Source file in a test category doesn't exist | Skip; record "Source not found" in report |
| Pre-existing test already covers a case | Skip; record "Pre-existing — <n> cases" in report |
| Test fails after 2 fix attempts | Skip with language skip mechanism; record error in report Section 5.3 |
| No DD provided | Proceed without DD; mark Sections 3 and 4 of report as "N/A" |
| Coverage tool not available | Report "Coverage not available" in Section 5.2; do not block on this |
| Coverage below rules threshold | Note in report; list modules below threshold |
| Language not in detection table | Ask user for language, test framework, and test command |
| Go tests (co-located) | Place test files alongside source files as `*_test.go`, not in separate folder |
| Java package structure | Mirror `src/main/java/<pkg>/` structure under `src/test/java/<pkg>/` |
