---
name: test-generator
description: >
  Generate comprehensive unit and integration tests for a codebase produced by
  the code-generator skill. Detects the target language and test framework from
  the repo manifest, scans for testable units, creates test infrastructure,
  writes tests category-by-category, runs them, and produces a populated Test
  Report. Use this skill whenever the user wants to generate tests, create test
  cases, add test coverage, write unit tests, write integration tests, or run
  the test generator on a code-generator output. Trigger on phrases like
  "generate tests", "create test cases", "add test coverage", "write tests for
  this repo", "run test-generator", or any request to produce tests for a
  code-generator output.
---

# Test Generator

Generate comprehensive unit and integration tests for a codebase produced by the
code-generator skill. Detects the target language and test framework from the repo
manifest, then produces a structured Test Report.

**Invocation format:** `/test-generator <System Name>, <Framework>`

Example: `/test-generator Accounting-Basic, React`

---

## Directory Layout

```
<ProjectRoot>/
├── outputs/
│   ├── Design_Document_<System Name>.md               ← input: DD for test mapping
│   └── Test_Report_<System Name>_<Framework>.md        ← output: populated report
├── templates/
│   └── Test_template.md                                ← input: report template to populate
└── <System Name>_<Framework>/                          ← input/output: generated repo
    ├── src/                                            ← source code to test
    ├── tests/                                          ← output: generated test files
    │   ├── helpers/                                    ← output: shared test infrastructure
    │   ├── unit/                                       ← output: unit tests
    │   └── integration/                                ← output: integration tests
    └── <manifest>                                      ← package.json, pyproject.toml, etc.
```

---

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | Generated repo | `<System Name>_<Framework>/` | Yes | Repo produced by the code-generator skill |
| 2 | Design Document | `outputs/Design_Document_<System Name>.md` | Yes* | DD for mapping test IDs (UT-xx, IT-xx) to generated tests |
| 3 | Report Template | `templates/Test_template.md` | Yes | Template to populate with test results |

**Note:** DD is optional — skill proceeds without it and marks DD mapping sections "N/A" if missing.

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

Detect the language and test framework from the repo manifest.

| Manifest Found | Language | Default Test Framework | Test Command |
|---|---|---|---|
| `package.json` + `tsconfig.json` | TypeScript | Vitest | `npx vitest run` |
| `package.json` (no tsconfig) | JavaScript | Vitest or Jest | `npx vitest run` or `npx jest` |
| `pyproject.toml` | Python | pytest | `python -m pytest` |
| `pom.xml` | Java | JUnit 5 | `mvn test` |
| `*.csproj` | C# | xUnit | `dotnet test` |
| `go.mod` | Go | go test + testify | `go test ./...` |
| `Cargo.toml` | Rust | cargo test | `cargo test` |
| `Gemfile` | Ruby | RSpec | `bundle exec rspec` |

If the manifest specifies a different test framework (e.g., Jest instead of Vitest),
use that instead of the default.

### Test Folder Convention

| Language | Unit test location | Integration test location |
|---|---|---|
| Python | `tests/unit/` | `tests/integration/` |
| TypeScript | `tests/unit/` or co-located `*.test.ts(x)` | `tests/integration/` |
| Java | `src/test/java/<package>/unit/` | `src/test/java/<package>/integration/` |
| Go | co-located `*_test.go` files | `integration_test/` or build-tagged files |
| C# | `<Project>.Tests/Unit/` | `<Project>.Tests/Integration/` |
| Rust | co-located `#[cfg(test)]` modules | `tests/` (integration tests) |

---

## Test Categories (Language-Agnostic)

Tests map to DD layers. Work through categories in this order (dependencies flow downward):

| Order | Category | DD Layer | What to test | Depends on |
|---|---|---|---|---|
| 1 | Cat 1 — Data Models | Layer 2 | Entity creation, field validation, type constraints, serialisation | Nothing |
| 2 | Cat 2 — Business Logic | Layer 3 | Each RULE-xx: input validation, state transitions, domain errors | Cat 1 (model factories) |
| 3 | Cat 3 — Persistence | Layer 5 | Repository CRUD: create, read, update, delete per entity | Cat 1 (model factories) |
| 4 | Cat 4 — Auth & Security | Layer 6 | Role guards, access control, credential handling | Cat 1 |
| 5 | Cat 5 — API / UI / CLI Handlers | Layer 4 | Each OP-xx: request/response, validation, error codes | Cat 2, Cat 3 (mocked) |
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

### Step 1 — Detect Language & Validate Environment

1. Identify the language and test framework from the manifest:
   ```bash
   ls <repo>/package.json <repo>/tsconfig.json <repo>/pyproject.toml <repo>/pom.xml <repo>/*.csproj <repo>/go.mod <repo>/Cargo.toml 2>/dev/null
   ```

2. Confirm dependencies are installed (language-specific):

   | Language | Check | Install if missing |
   |---|---|---|
   | TypeScript | `ls <repo>/node_modules/.package-lock.json` | `cd <repo> && npm install` |
   | Python | `pip list 2>/dev/null \| grep pytest` | `cd <repo> && pip install -e ".[dev]"` |
   | Java | `mvn dependency:resolve -q` | `mvn install -DskipTests` |
   | Go | `go mod verify` | `go mod download` |
   | C# | `dotnet restore` | `dotnet restore` |
   | Rust | `cargo check` | `cargo build` |

3. Confirm the test runner works:

   | Language | Command |
   |---|---|
   | TypeScript | `cd <repo> && npx vitest run --reporter=verbose 2>&1 \| tail -5` |
   | Python | `cd <repo> && python -m pytest --co -q 2>&1 \| tail -5` |
   | Java | `cd <repo> && mvn test -Dtest=NoSuchTest -q 2>&1 \| tail -5` |
   | Go | `cd <repo> && go test ./... -count=0 2>&1 \| tail -5` |
   | C# | `cd <repo> && dotnet test --list-tests 2>&1 \| tail -5` |
   | Rust | `cd <repo> && cargo test --no-run 2>&1 \| tail -5` |

4. Record pre-existing test counts for the report.

---

### Step 2 — Scan & Classify Testable Units

1. List all source files (using language-appropriate extensions):

   | Language | Glob pattern |
   |---|---|
   | TypeScript | `src/**/*.ts`, `src/**/*.tsx` |
   | Python | `src/**/*.py` |
   | Java | `src/main/java/**/*.java` |
   | Go | `internal/**/*.go`, `cmd/**/*.go` (exclude `*_test.go`) |
   | C# | `**/*.cs` (exclude `*.Tests/`) |
   | Rust | `src/**/*.rs` |

2. For each file, identify exported functions, classes, methods, and public interfaces.

3. List all existing test files.

4. Produce a gap analysis: which testable units have no corresponding test.
   Record this for the report.

---

### Step 3 — Create Test Infrastructure

Create shared test helpers appropriate to the detected language:

**Common infrastructure (all languages):**

| Purpose | Description |
|---|---|
| Factory functions | One factory per entity that returns valid default instances with optional overrides |
| Mock/stub helpers | API mock utilities, database stub helpers, or test doubles |
| Test configuration | Shared setup/teardown, test-specific config loading |

**Language-specific infrastructure:**

| Language | Files to create |
|---|---|
| TypeScript/React | `tests/helpers/renderWithProviders.tsx`, `tests/helpers/mockApi.ts`, `tests/helpers/factories.ts` |
| TypeScript/Node | `tests/helpers/mockApi.ts`, `tests/helpers/factories.ts` |
| Python | `tests/conftest.py` (pytest fixtures), `tests/factories.py` |
| Java | `src/test/java/<pkg>/TestFixtures.java`, `src/test/java/<pkg>/MockConfig.java` |
| Go | `internal/testutil/factories.go`, `internal/testutil/helpers.go` |
| C# | `<Project>.Tests/Fixtures/`, `<Project>.Tests/Helpers/` |
| Rust | `tests/common/mod.rs` |

Verify infrastructure compiles:

| Language | Command |
|---|---|
| TypeScript | `npx tsc --noEmit` |
| Python | `python -m py_compile tests/conftest.py tests/factories.py` |
| Java | `mvn test-compile -q` |
| Go | `go build ./internal/testutil/...` |
| C# | `dotnet build <Project>.Tests/` |
| Rust | `cargo test --no-run` |

---

### Step 4 — Generate Tests Category by Category

Work through the six categories in order. For each category:

1. **Read** the DD layer corresponding to this category to extract test targets
   (RULE-xx, OP-xx, entity names).
2. **Read** the source file being tested to understand its exact API.
3. **Write** the test file at the language-appropriate location.
4. **Run** tests after each category to verify:

   | Language | Command |
   |---|---|
   | TypeScript | `npx vitest run <test-file-path>` |
   | Python | `python -m pytest <test-file-path> -v` |
   | Java | `mvn test -Dtest=<TestClass>` |
   | Go | `go test -v -run <TestFunc> ./<package>/` |
   | C# | `dotnet test --filter <TestClass>` |
   | Rust | `cargo test <test_name>` |

5. **Fix** any failures before moving to the next category (max 2 fix attempts).
6. **Record** results: test ID, file created, cases count, pass/fail.

#### Category Details

**Cat 1 — Data Models (Layer 2):**
- Test entity creation with valid data
- Test field validation and type constraints
- Test serialisation / deserialisation (JSON round-trip)
- Test default values and factory functions

**Cat 2 — Business Logic (Layer 3):**
- One test group per RULE-xx from the DD
- Test valid inputs produce expected outputs
- Test invalid inputs produce expected domain errors
- Test state transitions (if applicable)
- Add comment citing rule: `// DD Rule: RULE-01` or `# DD Rule: RULE-01`

**Cat 3 — Persistence (Layer 5):**
- Test each repository operation (create, read, update, delete)
- Test not-found / empty-result scenarios
- Use in-memory store or mock DB as appropriate
- One test group per entity repository

**Cat 4 — Auth & Security (Layer 6):**
- Test role guard accepts correct roles
- Test role guard rejects incorrect roles
- Test unauthenticated access is denied
- Test sensitive data handling (hashing, redaction)

**Cat 5 — API / UI / CLI Handlers (Layer 4):**
- One test group per OP-xx from the DD
- Test happy path: correct request → correct response
- Test validation: invalid input → appropriate error code
- Test auth: protected endpoints reject unauthenticated requests
- Mock service layer (don't test through to persistence)

**Cat 6 — Integration (Cross-layer):**
- Test complete flows: request → handler → service → repository → response
- Test error propagation across layers
- Use minimal mocking (only external dependencies)
- Map to DD integration test IDs (IT-xx) if available

---

### Step 5 — Run Full Suite

1. Run the complete test suite with coverage:

   | Language | Command |
   |---|---|
   | TypeScript | `cd <repo> && npx vitest run --coverage --reporter=verbose` |
   | Python | `cd <repo> && python -m pytest --cov=src --cov-report=term-missing -v` |
   | Java | `cd <repo> && mvn test jacoco:report` |
   | Go | `cd <repo> && go test -v -coverprofile=coverage.out ./... && go tool cover -func=coverage.out` |
   | C# | `cd <repo> && dotnet test --collect:"XPlat Code Coverage"` |
   | Rust | `cd <repo> && cargo test 2>&1` (coverage via `cargo tarpaulin` if available) |

2. If coverage tooling requires an additional package, install it:

   | Language | Install command |
   |---|---|
   | TypeScript | `npm install -D @vitest/coverage-v8` |
   | Python | `pip install pytest-cov` |
   | Java | (Jacoco plugin in pom.xml) |
   | Go | (built-in) |
   | C# | `dotnet add package coverlet.collector` |
   | Rust | `cargo install cargo-tarpaulin` |

3. Record:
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
   # e.g. outputs/Test_Report_Accounting-Basic_React.md
   ```

   If the calling agent provided an explicit output path, use that instead.

### Step 8 — Post-Write Verification

After writing the test report and all test files, perform the following verification checks:

1. **Report existence check** — Confirm the test report file exists and is non-empty:
   ```bash
   wc -l "outputs/Test_Report_<System Name>_<Framework>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the test report. Verify it ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-generate the truncated section and append it.

3. **Test file completeness** — For each generated test file, read the last 5 lines. Verify no file ends mid-function or with an unclosed block. If any test file is truncated, re-generate the incomplete portion.

4. **Placeholder scan** — Search the test report for any remaining `{{placeholder}}` markers. Each found marker is a completeness failure — go back and fill it with actual data.

5. **Test count reconciliation** — Compare the total test count reported in the summary against the actual number of `test(` / `it(` / `def test_` / `func Test` calls found in test files. If the counts diverge by more than 10%, investigate and correct the report.

6. **All tests still pass** — Run the full test suite one final time to confirm no regressions were introduced during fix-ups:
   ```bash
   # Language-dependent: npm test, pytest, go test, etc.
   ```

**Gate:** If truncation is detected in any file, or if test counts don't reconcile, fix the issue before presenting results. Do not present a truncated report or broken test files as final output.

---

### Step 9 — Print Summary to Console

```
====================================================
  TEST GENERATOR — <System Name>_<Framework>
====================================================
  Date:           <date>
  Language:       <detected language>
  Test Framework: <detected framework>
  Design Doc:     Design_Document_<System Name>

  RESULTS
  ──────────────────────────────────────────────
  Source files scanned       <n>
  Testable units identified  <n>
  Pre-existing tests         <n>
  New tests created          <n>
  ──────────────────────────────────────────────
  Total test cases           <n>
  Passing                    <n>
  Failing                    <n>
  Skipped                    <n>
  Coverage                   <n>%
  ──────────────────────────────────────────────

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
   setup/teardown hooks (`beforeEach`, `setUp`, `@BeforeEach`, `t.Cleanup()`)
   for setup, not shared mutable state across tests.

7. **Mock at the boundary** — Mock external dependencies (APIs, databases, file
   systems), not internal functions. Keep integration tests as real as possible.

---

## Edge Cases

| Situation | Action |
|---|---|
| Repo manifest not found | Ask user for the language and test framework |
| Test framework not installed | Install it: `npm install -D vitest`, `pip install pytest`, etc. |
| `npm install` / `pip install` fails | Report blocker; stop execution and ask user to resolve |
| Source file in a test category doesn't exist | Skip; record "Source not found" in report |
| Pre-existing test already covers a case | Skip; record "Pre-existing — <n> cases" in report |
| Test fails after 2 fix attempts | Skip with language skip mechanism; record error in report Section 5.3 |
| No DD provided | Proceed without DD; mark Sections 3 and 4 of report as "N/A" |
| Coverage tool not available | Report "Coverage not available" in Section 5.2; do not block on this |
| Language not in detection table | Ask user for language, test framework, and test command |
| Go tests (co-located) | Place test files alongside source files as `*_test.go`, not in separate folder |
| Java package structure | Mirror `src/main/java/<pkg>/` structure under `src/test/java/<pkg>/` |
