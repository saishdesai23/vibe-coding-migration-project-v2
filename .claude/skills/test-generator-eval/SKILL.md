---
name: test-generator-eval
description: >
  Evaluate the quality of test code and test reports produced by the
  test-generator skill. Scores the output across 8 weighted dimensions
  with critical gates, penalty rules, fabrication detection, and auto-cap
  thresholds. Produces a scored evaluation report with a composite score
  and PASS / CONDITIONAL PASS / FAIL verdict. Use this skill whenever the
  user wants to evaluate, score, grade, assess, or review the output of
  the test-generator skill. Trigger on phrases like "evaluate the tests",
  "score the test generator output", "how good are the generated tests",
  "review the test-generator output", "assess test quality", "grade the
  tests", or any request to measure how well the test-generator performed.
---

# Test Generator Evaluator

Evaluate the output of the `test-generator` skill — both the generated test code
and the Test Report markdown — across 8 weighted dimensions with critical gates,
a penalty matrix, and fabrication detection. Produces a scored evaluation report
with a PASS / CONDITIONAL PASS / FAIL verdict.

**Invocation format:** `/test-generator-eval <System Name>, <Framework>, <Language>`

Example: `/test-generator-eval Accounting-Basic, React, TypeScript`

All three parameters are **required**. If any is missing, ask the user before proceeding.

The scoring framework is defined in `assets/Test_Evaluation_Template.md`.
Read that file before beginning any evaluation.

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

If the resolved rules directory does not exist, evaluate using Test Guide and REFERENCE.md only and note the limitation.

---

## Directory Layout

```
<ProjectRoot>/
├── .claude/
│   └── rules/
│       └── <role>/                                             ← input: coding standards rules
│           ├── coding-standards/
│           │   └── testing.md                                  ← primary: test patterns, coverage thresholds
│           └── anti-patterns/                                  ← testing anti-patterns to check
├── outputs/
│   ├── Design_Document_<System Name>.md                        ← input: DD used for alignment checks
│   └── Test_Report_<System Name>_<Framework>.md                ← input: test report from test-generator
├── <System Name>_<Framework>/                                  ← input: generated repo with tests
│   ├── src/
│   └── tests/
└── evaluation_reports/
    └── Test_Evaluation_Report_<System Name>_<Framework>.md     ← output
```

---

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | Generated repo (with tests) | `<System Name>_<Framework>/` | Yes | Repo after test-generator has run |
| 2 | Design Document | `outputs/Design_Document_<System Name>.md` | Yes | The DD — used to verify DD alignment (D4) and fabrication detection |
| 3 | Test Report | `outputs/Test_Report_<System Name>_<Framework>.md` | Yes | Test report produced by test-generator |
| 4 | Coding Standards Rules | `.claude/rules/<role>/` (resolved from Framework + Language) | Yes | Pre-authored testing standards, coverage thresholds, and anti-patterns. **Primary reference for D5 (Test Quality) and D6 (Infrastructure Quality).** |
| 5 | Test Catalogue | `../test-generator/references/test-catalogue.md` | Auto | Coverage baseline from the test-generator skill |

Parse the three arguments (System Name, Framework, Language) from the user's invocation string
by splitting on comma. Trim whitespace from all values.

If inputs 1, 2, or 3 cannot be located, ask the user before proceeding.
If the DD is absent, cap D4 at 5/10 and note in the report.

---

## Reference Files

Load before evaluating:

- **Coding Standards Rules** — If `.claude/rules/<role>/` exists, read:
  - `coding-standards/testing.md` — test stack, query priority, assertion patterns, mocking strategy, coverage thresholds, test writing rules
  - `anti-patterns/*.md` — testing anti-patterns to check against (module-level mocking, snapshot tests, testing implementation details, `data-testid` overuse)

  These become **primary checks** for D5 (Test Quality) and D6 (Infrastructure Quality).

- **`assets/Test_Evaluation_Template.md`** — Full framework: critical gates, 8 dimensions,
  weights, penalty matrix, auto-caps, scoring bands, verdict thresholds, and the report
  template to populate.
- **`references/REFERENCE.md`** — Detailed evidence criteria, auto-cap triggers,
  and scoring guidance for each of the 8 dimensions.

Also load from the **test-generator skill** (sibling directory):

- **`../test-generator/references/test-catalogue.md`** — The master catalogue of test IDs
  across categories. This is the coverage baseline.

---

## Step-by-Step Process

### Step 1 — Locate and Validate Inputs

Parse `<System Name>`, `<Framework>`, and `<Language>` from the invocation arguments.

1. Confirm the repo `<System Name>_<Framework>/` exists and contains test files.
2. Locate the Test Report at `outputs/Test_Report_<System Name>_<Framework>.md`.
3. Locate the DD at `outputs/Design_Document_<System Name>.md`.
4. **Detect language and test framework** from the repo manifest using the same
   detection table as the test-generator skill:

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

   If the manifest specifies a different test framework, use that instead of the default.

5. Load the test catalogue from `../test-generator/references/test-catalogue.md`.
6. Load `assets/Test_Evaluation_Template.md` and `references/REFERENCE.md`.

---

### Step 2 — Build Baselines (Before Reading Tests)

Build independent baselines **before** examining test code. This prevents bias.

1. **DD Test Spec Baseline:** Read DD Section 8 to count total UT-xx and IT-xx IDs.
   Record the full list. Count RULE-xx entries from DD Section 5 or equivalent.
2. **Source File Baseline:** List all source files in `src/` with their exports
   (functions, components, hooks, types). This is needed for fabrication detection.
3. **Catalogue Baseline:** Count test IDs per category from the test catalogue.

Record these counts — they are the denominators for coverage calculations.

---

### Step 3 — Run the Test Suite

Execute the tests independently to get ground-truth results using the test command
detected in Step 1. Install dependencies first if needed:

| Language | Install Command | Test Command |
|---|---|---|
| TypeScript / JavaScript | `npm install` | `npx vitest run --reporter=verbose` (or `npx jest --verbose`) |
| Python | `pip install -e ".[test]"` or `pip install -r requirements-test.txt` | `python -m pytest -v` |
| Java | (Maven handles deps) | `mvn test` |
| C# | `dotnet restore` | `dotnet test --verbosity normal` |
| Go | `go mod download` | `go test -v ./...` |
| Rust | (Cargo handles deps) | `cargo test -- --nocapture` |
| Ruby | `bundle install` | `bundle exec rspec --format documentation` |

Record:
- Total test files
- Total test cases (passing / failing / skipped)
- Any import errors or configuration failures
- Execution time
- Whether the install + test command succeeded without manual intervention

---

### Step 4 — Evaluate Critical Gates

Three binary gates. **If ANY gate fails, the composite score is capped at 4.0
and the verdict is FAIL**, regardless of dimension scores.

| Gate | Criterion | How to Check |
|------|-----------|--------------|
| **G1 — Tests Execute** | Install + test command completes without crash | Step 3 output — did the test runner finish? (Failures are OK; crashes are not) |
| **G2 — Pass Rate ≥ 50%** | At least half of all test cases pass | `passing / (passing + failing) ≥ 0.50` (skipped tests excluded from denominator) |
| **G3 — Minimum DD Coverage** | At least 40% of DD test specs (UT-xx + IT-xx) have a corresponding test | Count tests with `// DD Test: UT-xx` or `// DD Test: IT-xx` comments vs DD baseline |

Record each gate as **PASS** or **FAIL** with the measured value.

---

### Step 5 — Fabrication Detection

Check whether test code references source artefacts that **do not exist**.

1. Sample 10–15 test files. For each, check:
   - Do the imported source files exist at the specified paths?
   - Do the imported functions/components/hooks exist in those files?
   - Do mock return values match actual interfaces in source types?
2. Flag each phantom reference (import that resolves to nothing, function name
   that doesn't exist in the source, component prop that isn't defined).
3. Count total fabrications.

**Penalty:** Each fabrication deducts 1 point from D3 (Source Fidelity).
**Auto-cap:** 3+ fabrications cap D3 at 4/10.

---

### Step 6 — Gather Evidence Per Dimension

For each dimension D1–D8, follow the evidence collection steps in
`references/REFERENCE.md`.

**D1 — Catalogue Coverage:**
- Count test IDs per category vs catalogue baseline
- Record: `X of Y test IDs created` per category
- List missing test IDs

**D2 — Test Correctness:**
- Record pass/fail from Step 3
- Spot-check 5–10 passing tests for assertion quality
- For each failing test, determine root cause (test bug vs source bug)
- Flag tautological assertions (`expect(true).toBe(true)`)

**D3 — Source Fidelity:**
- For each category, compare test imports/props against actual source files
- Apply fabrication results from Step 5
- Check that mock return values match the real interfaces

**D4 — DD Alignment:**
- Map each DD UT-xx and IT-xx to a generated test
- Record: `X of Y DD test specs mapped`
- Verify RULE-xx coverage
- Check scenario match quality (Given/When/Then)

**D5 — Test Quality:**
- Review naming conventions in `describe`/`it` blocks
- Check test isolation (beforeEach usage, no shared state)
- Verify single-assertion focus
- Check mock boundary discipline
- No test interdependence: Can tests run in any order?
- DD Test ID comments: Are `DD Test: UT-xx` comments present?
- **When rules exist:** Check compliance with `coding-standards/testing.md`:
  - Uses `userEvent` over `fireEvent`?
  - Follows RTL query priority (`getByRole` > `getByLabelText` > `getByText` > `getByTestId`)?
  - Mocks at network level (MSW) not module level (`vi.mock`)?
  - Tests behavior not implementation?
  - No snapshot tests for components?
  - Meaningful test names?
- **Anti-pattern check:** Spot-check against `anti-patterns/*.md` for testing anti-patterns

**D6 — Infrastructure Quality:**
- Verify test helpers include all required providers
- Verify factories return correctly typed data
- Verify mock utilities properly mock the API layer
- Check that helpers create fresh state per test
- **When rules exist:** Check compliance with `coding-standards/testing.md`:
  - Test setup file follows rules pattern (jest-dom, RTL cleanup, MSW lifecycle)?
  - Render utility wraps QueryClientProvider + MemoryRouter per rules?
  - MSW handlers defined at network level per rules?
  - Factory overrides pattern matches rules convention?
  - Vitest/test config matches rules (environment, coverage thresholds)?

**D7 — Report Completeness:**
- Check for remaining `{{placeholder}}` text in Test Report
- Verify all sections are populated
- Compare reported numbers against actual test run (Step 3)
- Flag any data mismatch

**D8 — Execution Reliability:**
- Confirm install + test command (detected in Step 1) works from clean state
- Check for missing dependencies or broken imports
- Verify test config includes all test paths

---

### Step 7 — Score Each Dimension

Using evidence from Step 6, score each dimension 1–10 (0.5 increments) per the
guidance in `references/REFERENCE.md`.

**Every rationale must cite specific evidence** — a file path, test name, count,
or command output. Generic rationales are not acceptable.

Apply auto-cap thresholds from the dimension guide before finalising scores.

---

### Step 8 — Apply Penalty Matrix

After scoring dimensions, apply cumulative penalties:

| ID | Trigger | Deduction | Cap |
|----|---------|-----------|-----|
| P1 | Phantom test (imports non-existent source) | −0.3 per instance from composite | — |
| P2 | Tautological assertion (`expect(true).toBe(true)`) | −0.1 per instance from composite | max −1.0 |
| P3 | Hardcoded secret in test file (API key, password literal) | −0.5 per occurrence from composite | — |
| P4 | `it.skip` / `it.todo` without documented reason | −0.05 per instance from composite | max −0.5 |
| P5 | Report data mismatch (reported vs actual pass count differs by >5%) | −0.5 flat from composite | — |

```
raw_composite  = Σ (dimension_score × weight)
penalty_total  = Σ penalties (from table above)
final_composite = max(1.0, raw_composite − penalty_total)
```

If any critical gate failed:
```
final_composite = min(final_composite, 4.0)
```

---

### Step 9 — Determine Verdict

| Composite Score | Verdict | Meaning |
|----------------|---------|---------|
| **7.0 – 10.0** | **PASS** | Tests are production-ready; proceed to next phase |
| **5.0 – 6.99** | **CONDITIONAL PASS** | Tests are usable but have gaps; document issues for follow-up |
| **1.0 – 4.99** | **FAIL** | Tests require significant rework before use |
| Any gate failure | **FAIL** | Auto-fail regardless of composite score |

---

### Step 10 — Populate the Evaluation Report

1. Read `assets/Test_Evaluation_Template.md`.
2. Fill in all `{{placeholder}}` values with evidence and scores.
3. Populate the per-category coverage table.
4. Populate the failing tests table (if any).
5. Populate the DD alignment summary.
6. Record gate results, penalties, and fabrication findings.
7. Write the verdict and conclusion statement.
8. Save the report as:
   ```
   evaluation_reports/Test_Evaluation_Report_<System Name>_<Framework>.md
   ```
   Create the `evaluation_reports/` directory if it does not exist.

### Step 11 — Post-Write Verification

After writing the evaluation report, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "evaluation_reports/Test_Evaluation_Report_<System Name>_<Framework>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the report ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-generate the truncated section and append it.

3. **Score completeness** — Grep the written file for all dimension scores (D1 through D8). Every dimension must have a numeric score. Verify the composite score is present and the critical gate results (G1, G2, G3) are all recorded.

4. **Placeholder scan** — Search the written file for any remaining `{{placeholder}}` markers. Each found marker is a completeness failure — go back and fill it with actual data.

5. **Evidence check** — Verify that each scored dimension includes at least one evidence citation. A score without evidence is not valid.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete evaluation as final output.

---

### Step 12 — Print Summary to Console

```
====================================================
  TEST GENERATOR EVAL — <RepoName>-<tech>
====================================================
  Date:           <date>
  Test Report:    <report_filename>

  CRITICAL GATES
  ──────────────────────────────────────────────
  G1 Tests Execute          <PASS|FAIL>
  G2 Pass Rate ≥ 50%        <PASS|FAIL>  (xx%)
  G3 DD Coverage ≥ 40%      <PASS|FAIL>  (xx%)
  ──────────────────────────────────────────────

  DIMENSION SCORES
  ──────────────────────────────────────────────
  D1 Catalogue Coverage     (20%)   x.x / 10
  D2 Test Correctness       (20%)   x.x / 10
  D3 Source Fidelity        (15%)   x.x / 10
  D4 DD Alignment           (12%)   x.x / 10
  D5 Test Quality           (12%)   x.x / 10
  D6 Infrastructure Quality (10%)   x.x / 10
  D7 Report Completeness    ( 7%)   x.x / 10
  D8 Execution Reliability  ( 4%)   x.x / 10
  ──────────────────────────────────────────────
  Raw Composite                     x.xx / 10
  Penalties                        −x.xx
  Gate Cap Applied                  <Yes|No>
  ──────────────────────────────────────────────
  FINAL SCORE                       x.xx / 10

  Tests:     xxx passing, xx failing, xx skipped
  Catalogue: xx / xx test IDs (xx%)
  DD Specs:  xx / xx mapped (xx%)
  Penalties: xx applied (−x.xx total)

  VERDICT:   <PASS|CONDITIONAL PASS|FAIL>
  <one-line conclusion statement>

  Report: <path>
====================================================
```

---

## Honesty Rules (Non-Negotiable)

1. **Cite specifically** — Every dimension rationale must name at least one concrete
   artefact: a test file path, test name, pass/fail count, or source file reference.

2. **No score inflation** — If tests fail or categories are missing, the score must
   reflect it. A score of 8+ for D1 requires 80%+ catalogue coverage.

3. **Run the tests yourself** — Do not trust the test-generator's self-reported results.
   Run the test suite independently and use that output as ground truth.

4. **Failing tests reduce D2, not D1** — A test that exists but fails counts toward D1
   (Catalogue Coverage) but penalises D2 (Test Correctness).

5. **TODO stubs count as Partial** — Test files with `it.todo()` or `it.skip()` count
   as Partial for D1, not as fully covered.

6. **Report must match reality** — If the Test Report claims X passing tests but
   the actual run shows Y, the discrepancy penalises both D7 and triggers penalty P5.

7. **Count, don't estimate** — Write "14 of 16 test IDs" not "most test IDs".
   Exact numbers are required for every coverage metric.

8. **Fabrication is worse than omission** — A test that imports a non-existent
   source file is worse than a missing test. Fabrications trigger penalties and
   auto-caps; omissions only reduce coverage scores.

9. **Verify before claiming** — Before marking a test as Present, read the actual
   test file. Before claiming a source file is tested, confirm the import resolves.

10. **Bias toward strictness** — When evidence is ambiguous, score lower. The eval
    must be harder to pass than it is to fail.

---

## Edge Cases

| Situation | Action |
|---|---|
| Test-generator has not been run yet | Stop and inform the user to run test-generator first |
| Test Report not found | Score D7 as 1/10; continue evaluating the test code |
| DD not available | Cap D4 at 5/10; skip G3 gate (mark as N/A); note in report |
| Tests don't run at all | G1 = FAIL → composite capped at 4.0; score D8 as 1/10, D2 as 1/10 |
| Repo manifest not found | Ask user for the language and test framework |
| Test catalogue not found | Load from `../test-generator/references/test-catalogue.md`; if still missing, ask user |
| Some categories fully missing | Score D1 proportionally; note which categories in the report |
| Test-generator was run with skip rules | Check for "Skipped" entries; these penalise D1 but not D2 |
| Pass rate exactly 50% | G2 = PASS (≥ is inclusive) |
| All tests skip (0 pass, 0 fail) | G2 = FAIL (0/0 is not ≥ 50%); D2 = 1/10 |
