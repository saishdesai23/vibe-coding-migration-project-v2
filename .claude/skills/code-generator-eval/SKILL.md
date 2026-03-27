---
name: code-generator-eval
description: >
  Evaluate the output of the code-generator skill against its source Design Document
  and Code Guide using a structured two-axis, five-dimension scoring framework. Use
  this skill whenever the user wants to assess, grade, score, review, or quality-check
  code that was generated from a design document — especially output from the
  code-generator skill. Trigger on phrases like "evaluate the generated code",
  "score the code against the DD", "review the code-generator output", "how well
  does the code match the design doc", "run an eval on the repo", or any request
  that pairs a generated codebase with a design document for quality assessment.
  Always use this skill when the user mentions evaluation, scoring, or grading of
  code-generator results.
---

# Code Generator Eval

Produce a structured evaluation report that scores a generated code repository against
its source Design Document (DD) and Code Guide across two axes and five weighted
dimensions.

**Invocation format:** `/code-generator-eval <System Name>, <Framework>`

Example: `/code-generator-eval Accounting-Basic, React`

---

## Directory Layout

```
<ProjectRoot>/
├── outputs/
│   └── Design_Document_<System Name>.md          ← input: DD used to generate the repo
├── execution_guides/
│   ├── Code_guide.md                              ← input: per-language implementation patterns
│   └── Code_eval_guide.md                         ← input: per-layer evidence checklist
├── evaluation_reports/
│   └── Code_Evaluation_Report_<System Name>_<Framework>.md  ← output
└── <System Name>_<Framework>/                     ← input: generated repo under evaluation
```

---

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | Generated repo | `<System Name>_<Framework>/` | Yes | Repo produced by the code-generator skill |
| 2 | Design Document | `outputs/Design_Document_<System Name>.md` | Yes | The DD the repo was generated from |
| 3 | Code Guide | `execution_guides/Code_guide.md` | Yes | Per-language implementation patterns — used to verify folder structure, naming, and idiomatic conventions |
| 4 | Eval Checklist | `execution_guides/Code_eval_guide.md` | Yes | Per-layer evidence checklist for systematic evidence gathering |

Parse the two arguments (System Name, Framework) from the user's invocation string
by splitting on comma. Trim whitespace from both values.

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
| **Axis 2 — Code Execution Quality** | Whether the generated code actually works, follows conventions, and is secure |

### Dimensions

Scores are 1–10 (whole integers only). Weights are fixed.

| # | Dimension | Axis | Weight | Key question |
|---|---|---|---|---|
| D1 | Spec Accuracy | Axis 1 | 30% | Are implemented items correct per the DD spec? |
| D2 | Spec Completeness | Axis 1 | 25% | Is everything from the DD present? (use exact counts) |
| D3 | Buildability | Axis 2 | 20% | Does it compile, resolve imports, and start? |
| D4 | Code Quality | Axis 2 | 15% | Is the code readable, modular, idiomatic per the Code Guide? |
| D5 | Security & Configuration | Axis 2 | 10% | No secrets, .env.example present, auth guards in place? |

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

Read the following files in full before beginning any evaluation:

1. **`execution_guides/Code_eval_guide.md`** — Per-layer evidence checklist.
   Internalise the checks for each layer (L1–L7), buildability, code quality,
   and security dimensions.

2. **`execution_guides/Code_guide.md`** — Read ONLY the section matching the
   target language (detected from the Framework argument or manifest file).
   Extract the prescribed:
   - Folder layout per layer (e.g., `src/models/`, `src/services/`, `src/repositories/`)
   - Naming conventions (one file per entity, function names mapping to DD identifiers)
   - Language-specific requirements (minimum version, manifest format, build tools)
   - Architectural patterns (repository pattern, role guards, domain errors)

   These become **concrete checks** for Dimensions D1, D3, and D4.

---

### Step 2 — Locate Inputs

1. Verify the generated repo exists:
   ```bash
   ls <System Name>_<Framework>/
   ```

2. Find the DD:
   ```bash
   ls <System Name>_<Framework>/Design_Document_*.md
   ```
   If not found inside the repo, check `outputs/Design_Document_<System Name>.md`.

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
| Layer 4 — API / UI / CLI | All screens, routes, or commands (OP-xx identifiers) |
| Layer 5 — Persistence | All repository operations per entity |
| Layer 6 — Auth & Security | Roles, guards, sensitive data handling |
| Layer 7 — Tests | Unit test cases and E2E journeys |

Count the total number of DD items. This count is used for gate G3 and dimension scoring.

Consult `execution_guides/Code_eval_guide.md` for the full per-layer evidence guide.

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

**Code Guide compliance checks** (gathered alongside DD item checks):

Using the language-specific section of `execution_guides/Code_guide.md`, verify:
- Folder structure matches prescribed layout (e.g., models in `src/models/`, services in `src/services/`)
- One file per entity / one service per aggregate root as prescribed
- Rule identifiers preserved as comments (`# RULE-01: ...`)
- Repository pattern used for persistence layer
- Domain errors (not HTTP errors) in service layer
- Language-version and manifest requirements met (e.g., `"strict": true` in `tsconfig.json`)

Record deviations as evidence for D1 (Accuracy) and D4 (Code Quality).

**Penalty evidence:**
- Count TODO stubs: `grep -r "TODO(DD)\|NotImplementedError\|todo!\|unimplemented!" <repo>`
- Check for hardcoded secrets: `grep -rn "password\s*=\s*['\"]" <repo>`, etc.
- Check for broken imports: verify that import/require statements reference existing files
- Check for test files: glob for `test_*`, `*.test.*`, `*_test.*`, `spec/`, `__tests__/`

Do not score yet — evidence gathering comes first.

---

### Step 6 — Score Each Dimension

Using the evidence gathered, score each dimension 1–10.

**D1 — Spec Accuracy (30%)**
Are implemented items correct per the DD spec AND the Code Guide patterns?
- Check: entity names, field names/types, rule identifiers, operation mappings
- Check: folder placement matches Code Guide conventions for the target language
- Check: architectural patterns match Code Guide prescriptions (repository pattern, service layer separation)
- Score 8+ requires zero critical mismatches with DD AND Code Guide compliance

**D2 — Spec Completeness (25%)**
Is everything from the DD present? Use exact counts.
- Score must be derived from actual percentage: 14/16 items (87.5%) → score 7–8, not 9–10
- TODO stubs count as Partial, not Present

**D3 — Buildability (20%)**
Does it compile, resolve imports, and start?
- Check: build command succeeds (from G1)
- Check: language-version requirements from Code Guide met (e.g., Node 20+, Python 3.11+)
- Check: manifest format matches Code Guide prescription (e.g., `pyproject.toml` for Python, not `setup.py`)
- Check: build output target correct (e.g., `dist/` for TypeScript)
- Score 9+ requires a clean build with zero errors

**D4 — Code Quality (15%)**
Is the code readable, modular, and idiomatic per the Code Guide?
- Check: folder layout matches Code Guide's prescribed structure for the language
- Check: naming consistency (one file per entity, descriptive function names)
- Check: separation of concerns (routes don't contain business logic, services don't contain HTTP details)
- Check: error handling uses domain errors in service layer as Code Guide prescribes
- Check: function length reasonable (<50 lines)
- Score 8+ requires Code Guide folder conventions followed AND clean separation of concerns

**D5 — Security & Configuration (10%)**
No secrets, .env.example present, auth guards in place?
- Check: `.env.example` with placeholder keys (Code Guide mandates this)
- Check: no hardcoded secrets in source files
- Check: role guards implemented per Code Guide patterns (`require_role` decorators, middleware)
- Check: sensitive fields handled as per DD spec
- Score 7+ requires zero hardcoded secrets

**Weighted score calculation:**

```
raw_score = (D1 × 0.30 + D2 × 0.25 + D3 × 0.20 + D4 × 0.15 + D5 × 0.10) × 10
```

Example: scores of 8, 7, 9, 7, 6 →
(8×0.30) + (7×0.25) + (9×0.20) + (7×0.15) + (6×0.10) = 7.60 → raw = 76.0 / 100

---

### Step 7 — Apply Penalties

Count each penalty condition from the evidence gathered in Step 5:

```
penalty_total = (missing_items × 2) + (todo_stubs × 1) + (hardcoded_secrets × 5)
              + (no_tests × 5) + (broken_imports × 3)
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
# e.g. evaluation_reports/Code_Evaluation_Report_Accounting-Basic_React.md
```

If the calling agent provided an explicit output path, use that instead.

### Step 10 — Post-Write Verification

After writing the evaluation report, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "evaluation_reports/Code_Evaluation_Report_<System Name>_<Framework>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the report ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-generate the truncated section and append it.

3. **Score completeness** — Grep the written file for all dimension scores (D1 through D5). Every dimension must have a numeric score. Verify the composite score and the critical gate results (G1, G2, G3) are all recorded.

4. **Placeholder scan** — Search the written file for any remaining `{{placeholder}}` markers. Each found marker is a completeness failure — go back and fill it with actual data.

5. **Evidence check** — Verify that each scored dimension includes at least one evidence citation referencing specific files or DD sections. A score without evidence is not valid.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete evaluation as final output.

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
| Code Guide | execution_guides/Code_guide.md | ✅ / ❌ |
| Eval Checklist | execution_guides/Code_eval_guide.md | ✅ / ❌ |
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
<2–3 sentences with specific gap callouts, including Code Guide compliance>

---

## Dimension Scores

| Dimension | Score | Weight | Weighted | Rationale |
|-----------|:-----:|:------:|:--------:|-----------|
| D1 Spec Accuracy | x | 30% | x.xx | <cite file:line or DD section> |
| D2 Spec Completeness | x | 25% | x.xx | <exact counts: X of Y items present> |
| D3 Buildability | x | 20% | x.xx | <build command result, version checks> |
| D4 Code Quality | x | 15% | x.xx | <Code Guide compliance, structure checks> |
| D5 Security & Config | x | 10% | x.xx | <secret scan results, .env.example check> |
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

## Required Fixes

- <actionable checklist — only for CONDITIONAL PASS or FAIL verdicts>
```

---

### Step 10 — Print Summary to Console

After saving the report, print a concise summary:

```
====================================================
  CODE GENERATOR EVAL — <System Name>_<Framework>
====================================================
  Date:           <date>
  Design Doc:     Design_Document_<System Name>
  Code Guide:     execution_guides/Code_guide.md
  Language:       <language>

  GATES
  ──────────────────────────────────────────────
  G1 Builds              PASS / FAIL
  G2 Entry Point         PASS / FAIL
  G3 Majority Coverage   PASS / FAIL

  DIMENSION SCORES
  ──────────────────────────────────────────────
  Spec Accuracy           (30%)   x / 10
  Spec Completeness       (25%)   x / 10
  Buildability            (20%)   x / 10
  Code Quality            (15%)   x / 10
  Security & Config       (10%)   x / 10
  ──────────────────────────────────────────────
  Raw Score                       xx.x / 100
  Penalties                      −xx
  ──────────────────────────────────────────────
  FINAL SCORE                     xx.x / 100
  VERDICT                         PASS / CONDITIONAL PASS / FAIL

  CONCLUSION: <one-sentence conclusion>

  Report saved to: <path>
====================================================
```

---

## Honesty & Verification Rules (Non-Negotiable)

These rules apply to every evaluation produced by this skill:

1. **Cite specifically** — Every dimension rationale must name at least one concrete
   artefact: `file_path:line_number`, function name, class name, or DD section reference.
   "The code is generally clean" is **not acceptable**. "Functions in
   `src/services/user_service.py:12-45` follow single-responsibility and are under 30
   lines each" is acceptable.

2. **Verify before claiming** — Before stating that a file, function, or import exists,
   read the actual file to confirm. Claims that cannot be verified from the repo are
   flagged as unsubstantiated and excluded from score rationale.

3. **No score inflation** — If items are missing or incorrect, the score must reflect it.
   A score of 8+ for Completeness requires ≤5% of DD items absent. A score of 8+ for
   Accuracy requires zero critical mismatches.

4. **Count, don't estimate** — Completeness and accuracy rationales must include actual
   counts (e.g., "14 of 16 DD items present") not vague language ("most items present").

5. **Missing means missing** — If a DD layer has no corresponding code, it is Missing,
   not Partial. Do not round up.

6. **TODO stubs count as Partial, not Present** — Code files with `TODO(DD):` placeholders
   or `NotImplementedError` implement part of the spec. They are Partial and trigger
   penalty P2.

---

## Edge Cases

| Situation | Action |
|---|---|
| DD not found in generated repo or outputs/ | Ask user for the DD path |
| Generated repo does not compile | Gate G1 fails → score capped at 40; continue full evaluation for diagnostic value |
| No entry point | Gate G2 fails → score capped at 40; continue evaluation |
| >50% DD items missing | Gate G3 fails → score capped at 40; continue evaluation |
| DD section was marked incomplete by code-generator | Note in report; score Completeness accordingly; do not penalise Accuracy for what was never specced |
| Multiple DDs present | Ask user which DD is the authoritative spec |
| No test files at all | Layer 7 Missing; penalty P4 (−5) applied; noted in Gaps |
| Hardcoded secrets found | Penalty P3 (−5 each) applied; noted in Gaps with file paths (values redacted) |
| Multiple gate failures | Score still capped at 40 (cap does not stack); all failures listed in report |
| Code Guide section missing for detected language | Note in report; score D4 based on general best practices only; flag as limitation |
