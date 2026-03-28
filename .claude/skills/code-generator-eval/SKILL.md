---
name: code-generator-eval
description: >
  Evaluate the output of the code-generator skill against its source Design Document,
  coding standards rules, and Code Guide using a structured two-axis, five-dimension
  scoring framework. Use this skill whenever the user wants to assess, grade, score,
  review, or quality-check code that was generated from a design document — especially
  output from the code-generator skill. Trigger on phrases like "evaluate the generated
  code", "score the code against the DD", "review the code-generator output", "how well
  does the code match the design doc", "run an eval on the repo", or any request
  that pairs a generated codebase with a design document for quality assessment.
  Always use this skill when the user mentions evaluation, scoring, or grading of
  code-generator results.
---

# Code Generator Eval

Produce a structured evaluation report that scores a generated code repository against
its source Design Document (DD), coding standards rules, and Code Guide across two axes
and five weighted dimensions.

**Invocation format:** `/code-generator-eval <System Name>, <Framework>, <Language>`

Example: `/code-generator-eval Accounting-Basic, React, TypeScript`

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

If the resolved rules directory does not exist, evaluate using Code Guide only and note the limitation in the report.

---

## Directory Layout

```
<ProjectRoot>/
├── .claude/
│   └── rules/
│       └── <role>/                                        ← input: coding standards rules
│           ├── coding-standards/
│           ├── styling-guide/
│           ├── architecture-standards/
│           └── anti-patterns/
├── outputs/
│   └── Design_Document_<System Name>.md                   ← input: DD used to generate the repo
├── execution_guides/
│   └── Code_guide.md                                      ← input: per-language implementation patterns (fallback)
├── evaluation_reports/
│   └── Code_Evaluation_Report_<System Name>_<Framework>.md  ← output
└── <System Name>_<Framework>/                             ← input: generated repo under evaluation
```

---

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | Generated repo | `<System Name>_<Framework>/` | Yes | Repo produced by the code-generator skill |
| 2 | Design Document | `outputs/Design_Document_<System Name>.md` | Yes | The DD the repo was generated from |
| 3 | Coding Standards Rules | `.claude/rules/<role>/` (resolved from Framework + Language) | Yes | Pre-authored target technology standards — coding conventions, architecture, styling, anti-patterns. **Primary reference for D4 (Code Quality) and D5 (Security).** |
| 4 | Code Guide | `execution_guides/Code_guide.md` | Yes | Per-language implementation patterns — fallback when rules don't cover a topic |
| 5 | Eval Checklist | `references/FORMS.md` | Yes | Per-layer evidence checklist for systematic evidence gathering |

Parse the three arguments (System Name, Framework, Language) from the user's invocation string
by splitting on comma. Trim whitespace from all values.

If inputs 1 or 2 cannot be located, ask the user before proceeding.

---

## Output

| Output | Path |
|---|---|
| Evaluation Report | `evaluation_reports/Code_Evaluation_Report_<System Name>_<Framework>.md` |

If the calling agent provided an explicit output path, use that instead.

---

## Evaluation Framework

### Axes

| Axis | What it measures |
|---|---|
| **Axis 1 — Design Doc Translation** | How faithfully the generated code reproduces what the DD specifies |
| **Axis 2 — Code Execution Quality** | Whether the generated code actually works, follows coding standards rules and conventions, and is secure |

### Dimensions

Scores are 1–10 (whole integers only). Weights are fixed.

| # | Dimension | Axis | Weight | Key question |
|---|---|---|---|---|
| D1 | Spec Accuracy | Axis 1 | 30% | Are implemented items correct per the DD spec? |
| D2 | Spec Completeness | Axis 1 | 25% | Is everything from the DD present? (use exact counts) |
| D3 | Buildability | Axis 2 | 20% | Does it compile, resolve imports, and start? |
| D4 | Code Quality | Axis 2 | 15% | Is the code readable, modular, idiomatic per the coding standards rules and Code Guide? |
| D5 | Security & Configuration | Axis 2 | 10% | No secrets, .env.example present, auth guards per rules, no anti-patterns? |

### Critical Gates

Three gates are evaluated before detailed scoring. If **any** gate fails, the final
score is capped at 40 and the verdict is **FAIL**.

| Gate | Check | Fail condition |
|---|---|---|
| G1 — Builds | Run the language-appropriate build command | Build exits with non-zero |
| G2 — Entry Point | Glob for `main.*`, `app.*`, `index.*`, `program.*`, or manifest-declared entry | No entry point found |
| G3 — Majority Coverage | Quick scan: ≥50% of DD items have corresponding code files | <50% coverage |

### Penalty Rules

| ID | Condition | Deduction |
|---|---|---|
| P1 | Missing DD item (specified in DD but absent from repo) | −2 per item |
| P2 | TODO stub (`TODO(DD)`, `NotImplementedError`, `todo!`, `unimplemented!`) | −1 per stub |
| P3 | Hardcoded secret (password, API key, token in source) | −5 per occurrence |
| P4 | No test files at all | −5 (flat) |
| P5 | Broken import (import/require referencing non-existent module) | −3 per occurrence |
| P6 | Anti-pattern violation (documented in `anti-patterns/*.md`) | −2 per occurrence |

### Verdict Thresholds

| Final Score | Verdict |
|---|---|
| ≥ 75 | **PASS** |
| 60–74 | **CONDITIONAL PASS** |
| < 60 | **FAIL** |
| Any (gate failed) | **FAIL** (capped at 40) |

---

## Step-by-Step Process

### Step 1 — Load Reference Files

Read the following files before beginning any evaluation:

1. **Coding Standards Rules** — If `.claude/rules/<role>/` exists, read the relevant files:
   - `architecture-standards/project-structure.md` — expected folder layout, file naming conventions
   - `coding-standards/typescript.md` (or language-specific) — type system, naming, import order
   - `coding-standards/react-components.md` — component patterns, props standards
   - `coding-standards/hooks.md` — custom hook conventions
   - `coding-standards/state-management.md` — approved state tools, decision rules
   - `coding-standards/error-handling.md` — error boundary patterns, API error classes
   - `architecture-standards/routing.md` — route configuration patterns
   - `architecture-standards/data-fetching.md` — API client, query patterns
   - `architecture-standards/security.md` — auth, XSS prevention, RBAC
   - `architecture-standards/ci-cd.md` — dependencies, versions, ESLint/Prettier config
   - `styling-guide/css-methodology.md` — CSS Modules approach
   - `anti-patterns/*.md` — all anti-patterns to check against

   These become **concrete checks** for Dimensions D1, D4, and D5.

2. **`references/FORMS.md`** — Per-layer evidence checklist.
   Internalise the checks for each layer (L1–L7), buildability, code quality,
   and security dimensions.

3. **`execution_guides/Code_guide.md`** — Read ONLY the section matching the
   target language. Extract the prescribed patterns as **fallback checks** for topics not covered by rules.

---

### Step 2 — Locate Inputs

1. Verify the generated repo exists:
   ```bash
   ls <System Name>_<Framework>/
   ```

2. Find the DD at `outputs/Design_Document_<System Name>.md`.

3. Survey the generated repo structure:
   ```bash
   find <generated_repo> -type f | sort | grep -v -E "\.git|node_modules|__pycache__|dist|target"
   ```

4. Confirm the framework from the manifest file (`package.json`, `pyproject.toml`,
   `pom.xml`, `go.mod`, etc.).

---

### Step 3 — Read the Design Document

Parse the DD fully. Build a numbered checklist of everything the DD specifies:

| DD Layer | Items to check off |
|---|---|
| Layer 1 — System Overview | Entry point, architecture style, dependencies |
| Layer 2 — Data Models | All entities and their fields / types |
| Layer 3 — Business Logic | All rules (RULE-xx identifiers) and state transitions |
| Layer 4 — API / UI / CLI | All screens, routes, or commands (OP-xx, SCR-xx identifiers) |
| Layer 5 — Service Layer | All service operations per entity |
| Layer 6 — Auth & Security | Roles, guards, sensitive data handling |
| Layer 7 — Tests | Test infrastructure and placeholder |

Count the total number of DD items. This count is used for gate G3 and dimension scoring.

Consult `references/FORMS.md` for the full per-layer evidence guide.

---

### Step 4 — Evaluate Critical Gates

Before gathering detailed evidence, check the three critical gates:

**G1 — Builds:** Run the appropriate build command for the detected language:
- TypeScript/JavaScript: `npm install && npm run build` (or `npx tsc --noEmit`)
- Python: `pip install -e . 2>&1` or `python -c "import <package>"`
- Go: `go build ./...`
- Java: `mvn compile` or `gradle build`
- C#: `dotnet build`
- Rust: `cargo build`

Record the full command and whether it succeeded or failed.

**G2 — Entry Point:** Verify a runnable entry point exists by globbing for
`main.*`, `app.*`, `index.*`, `program.*`, or the manifest's declared entry.

**G3 — Majority Coverage:** Using the DD item count from Step 3, do a quick scan
to confirm that ≥50% of items have corresponding code files. A detailed item-by-item
check happens in Step 5, but this gate catches catastrophic under-delivery early.

If any gate fails: record the failure, set the score cap to 40, and continue the
evaluation (all dimensions are still scored for diagnostic value, but the final
score cannot exceed 40).

---

### Step 5 — Gather Evidence

For each DD item in the checklist, inspect the generated code and record:
- **Present** — implemented correctly, `file_path:line_number` and function/class name noted
- **Partial** — present but with deviations from the DD spec (describe deviation)
- **Missing** — specified in DD but absent from the generated repo
- **Extra** — present in code but not specified in DD (not penalised)

**Verification rule:** Before marking an item as Present, read the actual file to
confirm it exists and contains the expected implementation. Do not rely on file
listings alone.

**Coding Standards Rules compliance checks** (gathered alongside DD item checks):

When rules exist, verify:
- Folder structure matches `architecture-standards/project-structure.md` (feature-first, not layer-first)
- Component patterns follow `coding-standards/react-components.md` (function components, destructured props, composition patterns)
- Hooks follow `coding-standards/hooks.md` (rules of hooks, proper cleanup, custom hook conventions)
- State management follows `coding-standards/state-management.md` (TanStack Query for server state, Zustand for global, no duplicating server state in stores)
- Routing follows `architecture-standards/routing.md` (lazy loading, auth guards, route constants)
- Data fetching follows `architecture-standards/data-fetching.md` (API client, Zod validation at boundaries, query key factories)
- Security follows `architecture-standards/security.md` (token storage, XSS prevention, RBAC)
- Naming conventions follow `coding-standards/typescript.md` (PascalCase components, camelCase hooks, no `I` prefix on interfaces)
- No anti-patterns from `anti-patterns/*.md` are present in the generated code

**Code Guide compliance checks** (fallback when rules don't exist):
- Folder structure matches Code Guide's prescribed layout
- One file per entity / one service per aggregate root
- Rule identifiers preserved as comments
- Repository pattern used for persistence layer
- Domain errors in service layer

Record deviations as evidence for D1 (Accuracy) and D4 (Code Quality).

**Penalty evidence:**
- Count TODO stubs: `grep -r "TODO(DD)\|NotImplementedError\|todo!\|unimplemented!" <repo>`
- Check for hardcoded secrets: `grep -rn "password\s*=\s*['\"]" <repo>`, etc.
- Check for broken imports: verify that import/require statements reference existing files
- Check for test files: glob for `test_*`, `*.test.*`, `*_test.*`, `spec/`, `__tests__/`
- **Anti-pattern scan** (when rules exist): spot-check 5–10 files for documented anti-patterns (e.g., `useEffect` for derived state, `any` type, index as key, prop drilling, storing server state in Zustand)

Do not score yet — evidence gathering comes first.

---

### Step 6 — Score Each Dimension

Using the evidence gathered, score each dimension 1–10.

**D1 — Spec Accuracy (30%)**
Are implemented items correct per the DD spec AND the coding standards rules/Code Guide patterns?
- Check: entity names, field names/types, rule identifiers, operation mappings
- Check: folder placement matches rules `architecture-standards/project-structure.md` (or Code Guide conventions)
- Check: architectural patterns match rules prescriptions (feature-first modules, composition patterns, proper state management)
- Score 8+ requires zero critical mismatches with DD AND rules/Code Guide compliance

**D2 — Spec Completeness (25%)**
Is everything from the DD present? Use exact counts.
- Score must be derived from actual percentage: 14/16 items (87.5%) → score 7–8, not 9–10
- TODO stubs count as Partial, not Present

**D3 — Buildability (20%)**
Does it compile, resolve imports, and start?
- Check: build command succeeds (from G1)
- Check: language-version requirements from rules (`architecture-standards/ci-cd.md`) or Code Guide met
- Check: manifest format and dependency versions match rules
- Check: build output target correct
- Score 9+ requires a clean build with zero errors

**D4 — Code Quality (15%)**
Is the code readable, modular, and idiomatic per the coding standards rules (primary) or Code Guide (fallback)?
- **With rules:** Check folder layout matches `architecture-standards/project-structure.md`, component patterns match `coding-standards/react-components.md`, hooks follow `coding-standards/hooks.md`, state management follows `coding-standards/state-management.md`
- **Without rules:** Check folder layout matches Code Guide's prescribed structure
- Check: naming consistency (per `coding-standards/typescript.md` naming table or Code Guide)
- Check: separation of concerns (routes don't contain business logic, services don't contain HTTP details)
- Check: error handling uses patterns from `coding-standards/error-handling.md`
- Check: no documented anti-patterns from `anti-patterns/*.md`
- Score 8+ requires rules/Code Guide folder conventions followed AND clean separation AND zero anti-pattern violations

**D5 — Security & Configuration (10%)**
No secrets, .env.example present, auth guards per rules, no anti-patterns?
- Check: `.env.example` with placeholder keys
- Check: no hardcoded secrets in source files
- **With rules:** Check security patterns match `architecture-standards/security.md` (token storage, XSS prevention, RBAC via `Can` component or permission checks)
- **Without rules:** Check role guards implemented per Code Guide patterns
- Check: sensitive fields handled as per DD spec
- Score 7+ requires zero hardcoded secrets

**Weighted score calculation:**

```
raw_score = (D1 × 0.30 + D2 × 0.25 + D3 × 0.20 + D4 × 0.15 + D5 × 0.10) × 10
```

---

### Step 7 — Apply Penalties

Count each penalty condition from the evidence gathered in Step 5:

```
penalty_total = (missing_items × 2) + (todo_stubs × 1) + (hardcoded_secrets × 5)
              + (no_tests × 5) + (broken_imports × 3) + (anti_pattern_violations × 2)
final_score   = max(0, raw_score − penalty_total)
```

If a critical gate failed in Step 4: `final_score = min(final_score, 40)`

---

### Step 8 — Determine Verdict

| Final Score | Verdict |
|---|---|
| ≥ 75 | **PASS** |
| 60–74 | **CONDITIONAL PASS** |
| < 60 | **FAIL** |
| Any (gate failed) | **FAIL** (capped at 40) |

Write a one-sentence conclusion that states: what percentage of the DD was implemented,
the most significant gap (if any), and the verdict with score. Keep it under 30 words.

---

### Step 9 — Write the Evaluation Report

Save the completed report to:

```
evaluation_reports/Code_Evaluation_Report_<System Name>_<Framework>.md
```

```bash
mkdir -p evaluation_reports
```

If the calling agent provided an explicit output path, use that instead.

The report must include all of the following sections:

```markdown
# <System Name>_<Framework> — Code Evaluation Report
**Task:** Code Generation Evaluation
**Date:** <YYYY-MM-DD>

---

## Inputs

| Input | File | Present |
|-------|------|---------|
| Design Document | outputs/Design_Document_<System Name>.md | ✅ / ❌ |
| Coding Standards Rules | .claude/rules/<role>/ | ✅ / ❌ |
| Code Guide | execution_guides/Code_guide.md | ✅ / ❌ |
| Eval Checklist | references/FORMS.md | ✅ / ❌ |
| Generated Repo | <System Name>_<Framework>/ | ✅ / ❌ |

---

## Critical Gates

| Gate | Check | Result | Detail |
|------|-------|--------|--------|
| G1 | Builds | PASS / FAIL | <command run and result> |
| G2 | Entry Point | PASS / FAIL | <file found or not> |
| G3 | Majority Coverage | PASS / FAIL | <X of Y DD items have code (Z%)> |

---

## Axis Summaries

**Axis 1 — Design Doc Translation:**
<2–3 sentences with specific gap callouts>

**Axis 2 — Code Execution Quality:**
<2–3 sentences with specific gap callouts, including coding standards rules compliance>

---

## Dimension Scores

| Dimension | Score | Weight | Weighted | Rationale |
|-----------|:-----:|:------:|:--------:|-----------|
| D1 Spec Accuracy | x | 30% | x.xx | <cite file:line or DD section> |
| D2 Spec Completeness | x | 25% | x.xx | <exact counts: X of Y items present> |
| D3 Buildability | x | 20% | x.xx | <build command result, version checks> |
| D4 Code Quality | x | 15% | x.xx | <rules compliance, structure checks, anti-pattern results> |
| D5 Security & Config | x | 10% | x.xx | <secret scan results, .env.example check, rules security compliance> |
| **Composite** | | **100%** | **x.xx** | |

---

## Penalties

| ID | Condition | Count | Deduction | File references |
|----|-----------|:-----:|:---------:|-----------------|
| P1 | Missing DD items | x | −xx | <list> |
| P2 | TODO stubs | x | −xx | <list> |
| P3 | Hardcoded secrets | x | −xx | <list (values redacted)> |
| P4 | No test files | 0/1 | −xx | |
| P5 | Broken imports | x | −xx | <list> |
| P6 | Anti-pattern violations | x | −xx | <list with anti-pattern name and file> |
| | **Total** | | **−xx** | |

---

## Final Score

| | Value |
|---|---|
| Raw Score | xx.x / 100 |
| Penalties | −xx |
| Gate Cap | (none / capped at 40) |
| **Final Score** | **xx.x / 100** |
| **Verdict** | **PASS / CONDITIONAL PASS / FAIL** |

---

## Conclusion

<one sentence, under 30 words>

---

## Strengths

- <minimum 2 items, with file references>

## Gaps

- <all Missing or Partial items, with file references>

## Anti-Pattern Violations

- <list of anti-patterns found, citing the rules file and the violating code file:line>
- (or "None found" if clean)

## Required Fixes

- <actionable checklist — only for CONDITIONAL PASS or FAIL verdicts>
```

### Step 10 — Post-Write Verification

After writing the evaluation report, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty.

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the report ends with a complete section.

3. **Score completeness** — Grep the written file for all dimension scores (D1 through D5). Every dimension must have a numeric score. Verify the composite score and the critical gate results (G1, G2, G3) are all recorded.

4. **Placeholder scan** — Search the written file for any remaining `{{placeholder}}` markers.

5. **Evidence check** — Verify that each scored dimension includes at least one evidence citation referencing specific files or DD sections.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results.

### Step 11 — Print Summary to Console

After saving the report, print a concise summary:

```
====================================================
  CODE GENERATOR EVAL — <System Name>_<Framework>
====================================================
  Date:           <date>
  Design Doc:     Design_Document_<System Name>
  Rules:          .claude/rules/<role>/ (present / not found)
  Code Guide:     execution_guides/Code_guide.md
  Language:       <language>

  GATES
  ──────────────────────────────────────────────────
  G1 Builds              PASS / FAIL
  G2 Entry Point         PASS / FAIL
  G3 Majority Coverage   PASS / FAIL

  DIMENSION SCORES
  ──────────────────────────────────────────────────
  Spec Accuracy           (30%)   x / 10
  Spec Completeness       (25%)   x / 10
  Buildability            (20%)   x / 10
  Code Quality            (15%)   x / 10
  Security & Config       (10%)   x / 10
  ──────────────────────────────────────────────────
  Raw Score                       xx.x / 100
  Penalties                      −xx
  ──────────────────────────────────────────────────
  FINAL SCORE                     xx.x / 100
  VERDICT                         PASS / CONDITIONAL PASS / FAIL

  CONCLUSION: <one-sentence conclusion>

  Report saved to: <path>
====================================================
```

---

## Honesty & Verification Rules (Non-Negotiable)

1. **Cite specifically** — Every dimension rationale must name at least one concrete artefact: `file_path:line_number`, function name, class name, or DD section reference.

2. **Verify before claiming** — Before stating that a file, function, or import exists, read the actual file to confirm.

3. **No score inflation** — If items are missing or incorrect, the score must reflect it. A score of 8+ for Completeness requires ≤5% of DD items absent. A score of 8+ for Code Quality requires rules compliance AND zero anti-pattern violations.

4. **Count, don't estimate** — Completeness and accuracy rationales must include actual counts.

5. **Missing means missing** — If a DD layer has no corresponding code, it is Missing, not Partial.

6. **TODO stubs count as Partial, not Present.**

7. **Anti-pattern violations are penalised** — Each documented anti-pattern found in generated code triggers penalty P6 (−2) and lowers D4 score.

---

## Edge Cases

| Situation | Action |
|---|---|
| DD not found | Ask user for the DD path |
| Rules directory not found | Evaluate using Code Guide only; note limitation in report; D4 scored against Code Guide patterns |
| Generated repo does not compile | Gate G1 fails → score capped at 40; continue full evaluation |
| No entry point | Gate G2 fails → score capped at 40; continue evaluation |
| >50% DD items missing | Gate G3 fails → score capped at 40; continue evaluation |
| DD section was marked incomplete by code-generator | Note in report; score Completeness accordingly |
| Multiple DDs present | Ask user which DD is the authoritative spec |
| No test files at all | Layer 7 Missing; penalty P4 (−5) applied |
| Hardcoded secrets found | Penalty P3 (−5 each) applied; noted with file paths (values redacted) |
| Multiple gate failures | Score still capped at 40 (cap does not stack) |
| Rules section missing for detected language | Note in report; score D4 based on Code Guide + general best practices; flag as limitation |
