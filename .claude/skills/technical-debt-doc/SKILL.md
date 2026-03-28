---
name: technical-debt-doc
description: >
  Populate a Technical Debt Document (TDD) by reading a code repository and filling
  every section of a Technical_Debt_Document_Template.md. Use this skill whenever
  the user wants to generate, produce, populate, or fill a technical debt document
  or TDD from source code — regardless of programming language or framework. Trigger
  on phrases like 'generate a TDD', 'fill the technical debt doc from the repo',
  'document the technical debt', 'populate the TDD template', 'create a technical
  debt document from this codebase', or any request that involves producing structured
  technical debt documentation by analysing source code. Also trigger when the user
  provides or references both a TDD template file and a code repository together.
---

# Technical Debt Document Generator

Generates a populated Technical Debt Document by systematically reading a code repository and filling in every section of the template. Works across any language or framework.

## Autonomous Execution Policy

**This skill runs end-to-end without pausing for human confirmation.** Do not ask the user to confirm, approve, or choose at any point during execution. Every decision has a default resolution below — use it and move on. The only acceptable reason to stop is if the source repo contains zero source files.

| Situation | Auto-Resolution |
|---|---|
| Template not found at user path | Fall through to next resolution step silently |
| Multiple templates found | Use the one at `templates/Technical_Debt_Document_Template.md` |
| READ exists but looks incomplete | Use whatever is there; do not wait for a complete version |
| Ambiguous primary language | Use the language with the most source files by count |
| Cannot determine runtime version | Write "Not declared in any manifest file" in §2.2 and score D1 accordingly |
| A dimension has no findings | Write "No issues identified in the current codebase." — do not ask if the user wants deeper analysis |
| File is unreadable (binary/encoding) | Log it in §7C (Inaccessible Files) and continue |
| Repository is very large (>500 files) | Apply sampling strategy automatically — do not ask permission |

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   └── Technical_Debt_Document_Template.md   ← input template
├── execution_guides/
│   └── Technical_Debt_Document_Guide.md      ← extraction reference (read once upfront)
├── outputs/
│   └── Technical_Debt_Document_<SystemName>.md  ← output written here
└── <SourceRepo>/                              ← source repo to analyse
```

## Inputs

| Input | Source | Description |
|---|---|---|
| Template | `templates/Technical_Debt_Document_Template.md` | The template to populate. Use the user's own version if explicitly provided; otherwise use this path. |
| Extraction guide | `execution_guides/Technical_Debt_Document_Guide.md` | Section-by-section extraction guide with scoring guidance. **Read once in Step 1 — do not re-read per section.** |
| Source repository | Provided in the input query | The codebase to analyse. If no path is provided, ask the user for the directory path. |

**System Name** = the source repo directory name (e.g., `MyApp/` → System Name is `MyApp`).

If any input is missing, ask the user before proceeding.

## Output

| Output | Path |
|---|---|
| Populated Technical Debt Document | `outputs/Technical_Debt_Document_<SystemName>.md` |

If the calling agent provided an explicit output path (e.g., via OUTPUT_DIR), use that instead.

---

## Template Section Map

The template covers these sections (carry this checklist — do not re-read the full template during extraction):

| Section | Contents |
|---|---|
| Header | System Name, Repository, Date, Analyst, Version |
| §1 | Executive Summary: system overview + 5 critical findings + overall posture |
| §2 | Repository Overview: Solution Structure (2.1), Target Runtime (2.2), Large Files (2.3), Package Inventory (2.4), Database Access (2.5), Config Files (2.6), Test Projects (2.7), Code Quality Tooling (2.8) |
| §3 | Dimension Assessments D1–D17: Summary, Evidence bullets, 4-metric scoring table each |
| §4 | Master Scoring Matrix + Score Distribution |
| §5 | Top 10 Findings table |
| §6 | Remediation Roadmap: Horizon 1 (0–3 mo), Horizon 2 (3–12 mo), Horizon 3 (12+ mo) |
| §7 | Appendix: Raw Metrics (A), File Inventory (B), Inaccessible Files (C), Database Schema (D), CI/CD Pipeline Inventory (E) |

**Scoring formula:** `Priority Score = (Severity × 2) + Blast Radius + Frequency of Change`
Range: 4–20. Score ≥ 15 = **Critical**, 10–14 = **High**, 5–9 = **Medium**, < 5 = **Low**.

---

## Step-by-Step Process

### Step 1 — Load References (once)

1. Read `execution_guides/Technical_Debt_Document_Guide.md` in full. Retain in context for the entire session — do **not** re-read it per section or per dimension.
2. Read `templates/Technical_Debt_Document_Template.md`. Note the section checklist above — this is your completeness tracker. Do **not** carry the full 720+ line template in working context.
3. Confirm the source repo path exists. Derive the System Name from the directory name.
4. Note today's date for the `Date of Assessment` field.
5. If `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` exists, note its path for cross-referencing in D2, D7, D12, D15 — cross-reference rather than re-derive.

### Step 2 — Smart Repository Survey

**Do NOT run blanket `find . -type f` on the entire repo.** Use a two-pass approach:

**Pass 1 — Manifest & structure detection:**
```bash
ls -la <repo>/
ls <repo>/package.json <repo>/pyproject.toml <repo>/pom.xml <repo>/*.csproj <repo>/go.mod <repo>/Cargo.toml <repo>/Gemfile <repo>/*.sln <repo>/build.gradle 2>/dev/null
```

From the manifest, determine: primary language(s), package manager, project type (monorepo/single/workspace).

**Pass 2 — Targeted file listing:**
Use `Glob` with language-appropriate patterns (e.g., `**/*.py`, `**/*.ts`, `**/*.cs`) rather than listing everything. Skip: `node_modules/`, `vendor/`, `dist/`, `build/`, `__pycache__/`, `.git/`, `.next/`, `bin/`, `obj/`, `target/`.

### Step 3 — Fill §2 Repository Overview

Using the manifest and file listing from Step 2, fill §2.1–§2.8 directly. This produces shared facts (LOC, dependency count, runtime version, test count) used by all dimension assessments.

Use `Grep` tool (not bash grep) for targeted searches:
- §2.2 Runtime version: grep for version files (`.nvmrc`, `TargetFramework`, `go `, `python_requires`)
- §2.3 Large files: use LOC counts from Glob results
- §2.4 Dependencies: read manifest files directly
- §2.5 DB patterns: grep for `sqlite`, `postgres`, `mysql`, `mongodb`, ORM patterns
- §2.6 Config: glob for `*.env*`, `*.config.*`, `appsettings*`, `application*.yml`
- §2.7 Tests: glob for `test_*`, `*_test.*`, `*.spec.*`, `*.test.*`
- §2.8 Quality tooling: glob for `.eslintrc*`, `.prettierrc*`, `.flake8`, `.golangci*`, `sonar-project.properties`

### Step 4 — Parallel Dimension Assessment (3 subagents)

Launch **3 subagents in parallel**. Each subagent receives the repo path, the §2 facts, and runs only the evidence scans it needs (not all 14 categories). Each produces: findings ledger rows + dimension outputs (Summary + Evidence + Scoring table).

**Context-aware verification rule for all subagents:** Any finding scored Severity ≥ 4 must be verified by reading 3–5 lines of surrounding context — grep output alone is not sufficient.

---

**Subagent A — Platform & Pipeline (D1, D5, D6, D10, D12, D13):**

Dimensions: Language & Runtime Currency, Dependency Management, Testing & Testability, Build/CI/CD, Interoperability & Integration, Configuration & Secrets Management.

Evidence to gather (use `Grep` tool, not bash):
- Runtime version files, type safety signals (`# type: ignore`, `@ts-ignore`, `strict` in tsconfig)
- Dependency manifests — outdated, unpinned, abandoned packages
- Test file count and framework detection
- CI/CD pipeline files (`.github/workflows/`, `Jenkinsfile`, `azure-pipelines.yml`)
- HTTP client usage (`requests.get`, `fetch(`, `axios`, `HttpClient`)
- Hardcoded endpoints (`"http://`, `"https://` in source)
- Retry / circuit-breaker patterns
- Config duplication, `.env` committed vs. gitignored, environment separation
- Hardcoded credentials (`password =`, `api_key =`, `secret =` with literal values)

Scoring guide per dimension:
- D1: EOL runtime → Severity 4–5. Near-EOL → 3. Type safety disabled → 3. All current → 1.
- D5: Known CVEs → 5. Abandoned deps → 3–4. All current → 1.
- D6: Zero tests → 5. Some tests but <30% coverage → 3. Good coverage → 1.
- D10: No CI → 4. CI but no deploy automation → 2. Full pipeline → 1.
- D12: Hardcoded endpoints → 3. No retry logic → 2. Clean abstractions → 1.
- D13: Secrets in source → 5. No env separation → 3. Proper secrets management → 1.

---

**Subagent B — Structure & Docs (D2, D3, D15, D16, D17):**

Dimensions: Architecture & Modularity, Code Quality & Maintainability, Data Integrity & Ownership, Documentation & Knowledge, Developer Experience.

Evidence to gather (use `Grep` tool, not bash):
- Layer directory naming (`services/`, `domain/`, `repositories/`, `controllers/`, `handlers/`)
- Large files (god class candidates >500 LOC)
- Circular import indicators (relative imports in Python, barrel re-exports in TS)
- TODO/FIXME/HACK comments
- Magic numbers, dead code patterns, naming inconsistencies
- ORM model/schema files, migration tooling
- Hard-delete vs. soft-delete patterns
- Foreign key / referential integrity
- README quality, ADRs, inline doc comments
- Build setup guide, CONTRIBUTING.md, linting/formatting enforcement

Cross-reference READ if available for D2 and D15.

Scoring guide:
- D2: No layering → Severity 4–5. God class >1000 LOC → 3. Clean architecture → 1.
- D3: High duplication + dead code → 4. Some TODOs → 2. Clean → 1.
- D15: No FK constraints → 4. Hard deletes without audit → 3. Proper schema → 1.
- D16: No README → 3. No ADRs → 2. Well-documented → 1.
- D17: Broken build from clean checkout → 4. Missing setup guide → 2. Smooth DX → 1.

---

**Subagent C — Runtime Safety (D4, D7, D8, D9, D11, D14):**

Dimensions: Performance & Scalability, Data Access Patterns, Error Handling & Logging, Security, Concurrency & Thread Safety, Observability & Diagnostics.

Evidence to gather (use `Grep` tool, not bash):
- N+1 query patterns (DB calls inside loops), unbounded queries
- SQL injection candidates (string concatenation into queries)
- Parameterized query usage (positive signal)
- Transaction patterns (`BEGIN`, `.transaction`, `commit`, `rollback`)
- Empty catch/except blocks, generic error handlers
- Logging framework usage (`winston`, `pino`, `structlog`, `log4j`, etc.)
- Hardcoded credentials, command injection, insecure deserialization, weak crypto
- Global/module-level mutable state, thread/async patterns, synchronisation primitives
- APM/tracing/metrics libraries, health check endpoints

Cross-reference READ if available for D7.

Scoring guide:
- D4: N+1 queries → 3–4. No async where supported → 3. Efficient patterns → 1.
- D7: SQL injection found → Severity 5. No parameterized queries → 4. Clean ORM → 1.
- D8: Empty catch blocks → 3–4. No structured logging → 3. Good error handling → 1.
- D9: Injection vulnerabilities → 5. Hardcoded secrets → 5. All secure → 1. **Security findings ≥ 12 always elevated in ranking.**
- D11: Unprotected shared state → 4. No sync primitives → 3. Correct concurrency → 1.
- D14: No observability → 3. No health checks → 2. Full APM → 1.

---

### Step 5 — Findings Ledger & Synthesis (sequential, in parent)

After all 3 subagents return, merge their outputs:

1. **Build the consolidated findings ledger** — one markdown table, each row = one finding:

```markdown
| # | Dimension | File | Line | Description | Severity | Effort | Frequency | Blast Radius | Priority Score |
```

Priority Score = `(Severity × 2) + Blast Radius + Frequency`. Deduplicate: same `file:line` across dimensions → keep under the most relevant dimension.

2. **§4 Master Scoring Matrix** — copy scores from each dimension's scoring table, compute Priority Scores.

3. **§5 Top 10 Findings** — pull the 10 highest Priority Score items from the ledger. Security findings scoring ≥ 12 are elevated to the top of their priority band.

4. **§6 Remediation Roadmap:**
   - Horizon 1 (0–3 months): Priority ≥ 12, Effort ≤ M — security vulns, data-loss risks, build-breaking issues
   - Horizon 2 (3–12 months): Priority 10–14 — structural refactoring, new infrastructure
   - Horizon 3 (12+ months): remaining items — platform modernisation, strategic improvements

5. **§1 Executive Summary** — write last. System overview from §2. Top 5 findings from §5. Overall posture = modal score band from §4 (if tied, use higher band).

6. **§7 Appendix** — compile raw metrics, file inventory, inaccessible files, DB schema, CI/CD inventory.

### Step 6 — Cross-Section Consistency Validation

Before writing, verify:

| Rule | Check |
|---|---|
| §2.4 dep count = §7A dep count | Dependency count in Package Inventory matches Raw Metrics |
| §5 Top 10 sorted by Priority Score | Each row's score ≥ the next row's score (with D9 security tiebreak) |
| §1 "5 critical findings" = top 5 of §5 | Executive Summary bullets match first 5 of Top 10 Findings |
| §6 H1 items all have Priority ≥ 12, Effort ≤ M | Verify against §4 matrix |
| §4 Score Distribution sums to 17 | Critical + High + Medium + Low counts = 17 |
| §7A metrics match §2/§3 evidence | Total source files, test projects, injection locations all consistent |
| Priority Score formula | For each D1–D17: `(Severity × 2) + Blast Radius + Frequency = stated Priority Score` |

Fix any inconsistencies before proceeding.

### Step 7 — Self-Verification (grep-based)

Run a lightweight completeness check — do not attempt to call external Python scripts:

```bash
# Verify all 17 dimensions present
for D in D1 D2 D3 D4 D5 D6 D7 D8 D9 D10 D11 D12 D13 D14 D15 D16 D17; do
  grep -q "### ${D}:" "$OUTPUT" && echo "✓ $D" || echo "✗ MISSING: $D"
done

# Verify all major sections present
for S in "Executive Summary" "Repository Overview" "Master Scoring Matrix" \
         "Top 10 Findings" "Remediation Roadmap" "Appendix"; do
  grep -q "$S" "$OUTPUT" && echo "✓ $S" || echo "✗ MISSING: $S"
done
```

If any sections are missing, add them automatically before writing the final output.

### Step 8 — Write Output

```bash
mkdir -p outputs
# Write to: outputs/Technical_Debt_Document_<SystemName>.md
```

Confirm the resolved output path to the user before writing.

### Step 9 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "outputs/Technical_Debt_Document_<SystemName>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the document ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-extract the truncated section and append it.

3. **Section completeness** — Grep the written file for all expected top-level headings from the template (Executive Summary, Repository Overview, and all dimension sections D1 through D17). Every section must be present. Report any missing sections.

4. **Placeholder scan** — Search the written file for any remaining `[placeholder]`, `[TODO]`, `[TBD]`, `{{placeholder}}`, or `<placeholder>` markers. Each found marker is a completeness failure — go back and fill it with extracted content.

5. **Minimum length check** — Verify the file is at least 200 lines. A shorter document likely indicates incomplete extraction.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete document as final output.

### Step 10 — CVE Scan (opportunistic)

Attempt available package audit tools silently — if a tool is not installed, it fails quietly:

```bash
npm audit --json 2>/dev/null | head -50
pip-audit --format json 2>/dev/null | head -50
dotnet list package --vulnerable 2>/dev/null | head -50
cargo audit 2>/dev/null | head -50
```

If any tool succeeds, incorporate findings into D5 evidence and update Priority Score. If none available, document the limitation in D5: *"CVE verification was not possible from source analysis alone."*

---

## Quality Checklist

- [ ] Every section from the template is present and filled
- [ ] All 17 dimensions have Summary, Evidence, and Scoring table
- [ ] All findings include severity ratings and file/location references
- [ ] No section contains only generic filler — every claim grounded in actual code
- [ ] Executive summary accurately reflects the findings below it
- [ ] Recommendations are actionable (not just "improve this")
- [ ] Cross-section consistency validated (Step 6 rules all pass)
- [ ] Self-verification passed (Step 7)
- [ ] Priority Score formula correct for all 17 dimensions

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| Read extraction guide once (Step 1), not per-dimension | ~17+ file reads eliminated |
| Use `Glob`/`Grep` tools instead of bash `find`/`grep` | Structured output, fewer tokens than raw shell dumps |
| 3 subagents instead of 5 (merged Wave 1 + Wave 2) | 2 fewer agent spawns, less context duplication |
| Each subagent runs only its own evidence scans | Parent context stays lean (~200 lines vs ~500+) |
| No Python eval script attempts | 2 fewer failed tool calls |
| Template as checklist, not full 720-line carry | ~720 lines freed from working context |

## Language-Specific Tips

| Language | Key debt signals to look for |
|---|---|
| Python | Missing type hints, bare `except`, mutable defaults, no virtual env pinning |
| JavaScript/TypeScript | `any` types, `var` usage, callback hell, missing `await`, unhandled promise rejections |
| Java | Raw types, checked exception swallowing, god classes, missing `@Override` |
| Go | Ignored errors (`_`), goroutine leaks, overly large interfaces |
| C# | Synchronous I/O in async context, missing `using` blocks, reflection abuse |
| Ruby | Missing frozen string literals, N+1 ActiveRecord, monkey-patching core classes |
| Rust | Excessive `unwrap()`/`expect()`, `unsafe` blocks without documentation |
