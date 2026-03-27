---
name: reverse-engg-analysis-doc-eval
description: >
  Evaluate the quality of a Reverse-Engineered Analysis Document produced
  by the reverse-engg-analysis-doc skill. Use this skill whenever the user wants to assess,
  score, grade, review, or measure the output of a READ generation run. Trigger
  on phrases like "evaluate the READ", "score the READ output", "how good is
  this READ", "review the generated analysis document", "check the redd-generator
  output", or any request to measure quality of a populated READ file.
  Also trigger when the user provides both a generated READ file and the source
  repository or template it was derived from.
---

# Reverse-Engineered Analysis Document Evaluator

Evaluate a populated Reverse-Engineered Analysis Document against eight weighted dimensions using strict, evidence-based scoring. Produces a scored evaluation report.

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   ├── Reverse_Engineered_Analysis_Document_Template.md              ← input: original template (for D3)
│   └── Reverse_Engineered_Analysis_Document_Evaluation_Template.md   ← input: eval report template
├── execution_guides/
│   └── Reverse_Engineered_Analysis_Document_Guide.md                 ← input: extraction guide (enriches D1/D3/D7)
├── outputs/
│   └── Reverse_Engineered_Analysis_Document_<SystemName>.md          ← input: READ under evaluation
├── evaluation_reports/
│   └── Reverse_Engineered_Analysis_Document_Evaluation_Report_<SystemName>.md  ← output
└── <SourceRepo>/                                                    ← input: source repo for ground truth
```

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | READ under evaluation | `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` | Yes | The populated document to evaluate |
| 2 | Source repository | Path from invocation or ask user | Yes | Same repo used to generate the READ — used for ground truth |
| 3 | READ template | `templates/Reverse_Engineered_Analysis_Document_Template.md` | Yes | Used to check template adherence (D3) |
| 4 | Extraction guide | `execution_guides/Reverse_Engineered_Analysis_Document_Guide.md` | Yes | Enriches D1 ground truth, D3 format rules, D7 security patterns |
| 5 | Eval report template | `templates/Reverse_Engineered_Analysis_Document_Evaluation_Template.md` | Yes | Structural skeleton for the output report |

**System Name** = the source repo directory name (e.g., `MyApp/` → System Name is `MyApp`).

If inputs 1 or 2 are missing, ask the user before proceeding.

## Output

| Output | Path |
|---|---|
| Evaluation Report | `evaluation_reports/Reverse_Engineered_Analysis_Document_Evaluation_Report_<SystemName>.md` |

If the calling agent provided an explicit output path, use that instead.

---

## Evaluation Dimensions

Scores are 1–10 (whole integers only). Weights are fixed.

| ID | Dimension | Weight | Critical | What it measures |
|---|---|---|---|---|
| D1 | Input Coverage | 20% | Yes | Did the READ capture everything in the repository? |
| D2 | Translation Accuracy | 20% | Yes | Are all facts, entities, and logic correctly represented? |
| D3 | Template Adherence | 15% | Yes | Is every template section fully and correctly populated? |
| D4 | Source Traceability | 12% | | Can every claim be traced to a specific file or section? |
| D5 | Synthesis Quality | 12% | | Are cross-layer connections and conflicts handled coherently? |
| D6 | Clarity & Readability | 10% | | Is the document usable without the source code? |
| D7 | Insight & Value Add | 7% | | Does the READ surface non-obvious risks or patterns? |
| D8 | Actionability | 4% | | Can a developer immediately build from this document? |

## Critical Dimension Gate

D1, D2, and D3 are **critical**. If any scores below **5**, the evaluation **auto-fails** regardless of composite. The composite is capped at **4.0**.

## Scoring Formula

```
Composite = (D1 × 0.20) + (D2 × 0.20) + (D3 × 0.15) + (D4 × 0.12)
          + (D5 × 0.12) + (D6 × 0.10) + (D7 × 0.07) + (D8 × 0.04)
```

| Band | Range |
|---|---|
| Exceptional | 9–10 |
| Strong | 7–8 |
| Adequate | 5–6 |
| Weak | 3–4 |
| Failing | 1–2 |

---

## Step-by-Step Process

### Step 1 — Load All References (once, in parallel)

Read these **in parallel** — they are independent:

1. **READ under evaluation** — `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md`. Build a **READ Claims Register** as you read:
   - Counts: entities, screens, operations, rules documented
   - Sections complete vs. remaining `[bracket]` placeholders
   - Collect at least 15 spot-checkable claims across all layers
   - Cross-references between layers (`→ L3.RULE-1`, `→ L5.OP-02`)
   - Source-language syntax outside Section 2.4
   - Technology-specific names outside Section 1.4

2. **Extraction guide** — `execution_guides/Reverse_Engineered_Analysis_Document_Guide.md`. Retain for:
   - D1: language-specific patterns to verify ground truth (what the READ should have found)
   - D3: per-section formatting rules (e.g., "Row 1 = workspace file", file classification rules)
   - D7: security scan patterns (Section 6.4 patterns for injection, credentials, hardcoded paths)

3. **READ template** — `templates/Reverse_Engineered_Analysis_Document_Template.md`. Note section headings, required block formats, Quality Gates Checklist.

4. **Eval report template** — `templates/Reverse_Engineered_Analysis_Document_Evaluation_Template.md`. Note placeholder list (used at write time only — do not carry full template in context).

5. Note today's date.

### Step 2 — Build Ground Truth from Repository

**Do NOT run `find . -type f` on the entire repo.** Use targeted `Glob`/`Grep`:

**Pass 1 — Language detection:**
```bash
ls <repo>/package.json <repo>/pyproject.toml <repo>/pom.xml <repo>/*.csproj <repo>/go.mod <repo>/Cargo.toml <repo>/Gemfile <repo>/*.sln 2>/dev/null
```

**Pass 2 — Targeted counting by category** (use `Glob` tool):
- **Source modules**: glob for language-appropriate extensions (`**/*.py`, `**/*.ts`, etc.), excluding `node_modules/`, `vendor/`, `dist/`, `build/`, `__pycache__/`, `.git/`
- **Entities/models**: use extraction guide patterns — grep for `@Entity`, `class.*Model`, `CREATE TABLE`, `Schema(`, `DbSet<` etc. based on detected language
- **Screens/UI**: grep for route definitions, component exports, form handlers, view classes
- **Operations**: grep for repository/DAO methods, service methods with storage interaction
- **Business rules**: grep for validation functions, guard clauses, calculation functions
- **Security patterns**: grep for injection candidates, hardcoded credentials, plaintext passwords (using extraction guide Section 6.4 patterns)
- **Config files**: glob for `*.env*`, `*.config.*`, `appsettings*`, `Dockerfile`

**Record ground truth counts:**
- Total source files: ___
- Total entities: ___
- Total screens/UI: ___
- Total operations: ___
- Total business rules: ___

These are the baseline for D1 scoring.

### Step 3 — Score Each Dimension

Work through all eight dimensions. **Do not re-read any reference files.** Use what was loaded in Step 1.

**Scoring rules:**
- Whole integers only (1–10). No half-points.
- Every score requires at least two specific pieces of evidence.
- A score of 10 means zero issues found — not "mostly fine".
- Do not average across sections — a single critical failure pulls scores down hard.
- When evidence is ambiguous, score lower not higher.

---

#### D1 — Input Coverage (20%) — CRITICAL

Compare Ground Truth (Step 2) against READ Claims Register (Step 1):
- Calculate coverage ratio: `(items in READ) / (items in ground truth)` per category
- Check every entity in code appears in Layer 2
- Check every screen/UI file appears in Layer 4
- Check every service operation appears in Layer 5
- **Extraction guide enrichment**: verify the READ used the correct language-specific extraction patterns (e.g., did it find `@Entity` classes in a Java repo, `models.Model` in Django?)

**Auto-caps:**

| Condition | Cap |
|---|---|
| Any entire layer empty (L2–L7) when repo has relevant content | 4 |
| INVENTORY missing or zero rows | 3 |
| Coverage below 50% for any category | 5 |
| Coverage below 25% for any category | 3 |

**Penalties:** −0.5 per missing entity/screen/operation (max −3 each). −1 if INVENTORY counts don't match tables.

---

#### D2 — Translation Accuracy (20%) — CRITICAL

Spot-check **at least 10 claims** across all layers:
- At least 3 entity attribute/type checks (L2 vs. source)
- At least 3 business rule logic checks (L3 pseudocode vs. source)
- At least 2 operation signature checks (L5 vs. source)
- At least 2 screen/action checks (L4 vs. source)

Verify: attributes match code, pseudocode matches control flow, inputs/outputs match signatures, error codes match actual handling. Flag misrepresentation, wrong values, inverted logic, fabricated claims.

Report as `checked: X, correct: Y, error rate: Z%`.

---

#### D3 — Template Adherence (15%) — CRITICAL

Compare READ structure against the template:
- Every section heading present and in correct order
- No `[bracket]` placeholders remaining (or correctly marked `[Not found in codebase]`)
- All required block formats: `ENTITY:`, `RULE-n:`, `SCREEN: SCR-nn`, `OPERATION: OP-nn`
- All pseudocode in `PROCEDURE...BEGIN...END` format
- Quality Gates Checklist items satisfied
- Document Metadata table populated
- **Extraction guide enrichment**: verify per-section formatting rules (e.g., workspace table Row 1 = workspace file, file classification matches guide categories)

---

#### D4 — Source Traceability (12%)

- Do RULE blocks cite `Source:` module and method?
- Do SCREEN blocks cite `Source Module:`?
- Do OPERATION blocks cite `Invoked from:`?
- Cross-layer references using `(→ Lx.Identifier)` notation consistently?
- Gaps explicitly flagged rather than silently omitted?

Report: ratio of attributed vs. total blocks.

---

#### D5 — Synthesis Quality (12%)

- Do L4 ACTIONs reference correct L3 RULEs and L5 OPs?
- Do L5 OPs reference correct L2 entities?
- Does L6 access control matrix cover all L5 operations?
- Does L7 test catalogue cover all L3 rules and L5 error codes?
- Are conflicts between layers surfaced explicitly?

---

#### D6 — Clarity & Readability (10%)

- Pseudocode free of source-language syntax?
- All canonical types used correctly (no raw language types in body)?
- Descriptions in plain English?
- Free of contradictions or ambiguous statements?
- Usable by developer unfamiliar with the codebase?

---

#### D7 — Insight & Value Add (7%)

- Non-obvious security risks called out in L1.7 and L6.4?
- Data quality risks in L2.5 specific and actionable?
- L1.3 provides genuine layer separation analysis?
- L1.6 gives meaningful recommended architecture?
- Edge cases in L7.4 derived from real boundary conditions?
- **Extraction guide enrichment**: verify L6.4 findings match the security patterns the guide says to look for (injection, credentials, hardcoded paths, missing validation). Flag patterns the guide specifies but the READ missed.

Measure: specificity ratio = `(specific entries) / (total entries) × 100%`.

---

#### D8 — Actionability (4%)

- Can a developer implement L2 entities from the document alone?
- Can a developer implement L5 operations from pseudocode alone?
- All error codes defined with conditions and recovery paths?
- L7 tests specific enough to implement without consulting original code?
- Anything requiring clarification before starting?

---

### Step 4 — Apply Gates and Calculate Composite

**4a — Critical Dimension Gate:**
If D1, D2, or D3 < 5 → `GATE_STATUS = FAIL`, cap composite at 4.0. Otherwise `GATE_STATUS = PASS`.

**4b — Calculate Composite:**
```
Composite = (D1 × 0.20) + (D2 × 0.20) + (D3 × 0.15) + (D4 × 0.12)
          + (D5 × 0.12) + (D6 × 0.10) + (D7 × 0.07) + (D8 × 0.04)
```

If GATE_STATUS = FAIL, cap at 4.0.

**4c — Map to band:** Exceptional (9-10), Strong (7-8), Adequate (5-6), Weak (3-4), Failing (1-2).

### Step 5 — Populate Evaluation Report

Use `templates/Reverse_Engineered_Analysis_Document_Evaluation_Template.md` as the structural skeleton. Fill every placeholder.

**Fixed values for this skill:**

| Placeholder | Value |
|---|---|
| `{{TASK_NAME}}` | `Reverse-Engineered Analysis Document Generation` |
| `{{TASK_DEFINITION}}` | `Produce a language-agnostic Reverse-Engineered Analysis Document from a code repository, populating all seven layers so that a developer with no knowledge of the source language can fully reimplement the system from the document alone.` |
| `{{MARKDOWN_FILE}}` | `not provided` |
| `{{MARKDOWN_PRESENT}}` | `not provided` |
| `{{CODE_REPO}}` | Name of the repository directory |
| `{{CODE_REPO_PRESENT}}` | `✅ Yes` |
| `{{OUTPUT_FILE}}` | `Reverse_Engineered_Analysis_Document_<SystemName>` |

Group strengths as **Exceptional / Notable / Solid**. Group improvement areas as **Critical / Moderate / Minor**.

Remove the Placeholder Reference section before saving.

### Step 6 — Write Output

```bash
mkdir -p evaluation_reports
# Write to: evaluation_reports/Reverse_Engineered_Analysis_Document_Evaluation_Report_<SystemName>.md
```

Confirm the resolved output path to the user before writing.

### Step 7 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "evaluation_reports/Reverse_Engineered_Analysis_Document_Evaluation_Report_<SystemName>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the report ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-generate the truncated section and append it.

3. **Score completeness** — Grep the written file for all dimension scores (D1 through D8). Every dimension must have a numeric score. Verify the composite score is present and calculated correctly.

4. **Placeholder scan** — Search the written file for any remaining `{{placeholder}}` markers. Each found marker is a completeness failure — go back and fill it with actual data.

5. **Evidence check** — Verify that each scored dimension includes at least one evidence citation. A score without evidence is not valid.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete evaluation as final output.

---

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| Read eval guide once (Step 1), not per-dimension | ~8 file reads eliminated |
| Targeted `Glob`/`Grep` instead of full `find` scan | 50-90% fewer tokens on ground truth building |
| Dimension scoring criteria inlined in SKILL.md | Guide serves as supplementary detail only |
| Eval template as skeleton at write time | ~120 lines freed from working context |
| Extraction guide enriches D1/D3/D7 without adding dimensions | Better scoring precision, same structure |

## Scoring Principles

1. **Score what is present**, not what was attempted.
2. **Every score requires at least two pieces of specific evidence** — file name, section reference, quoted claim, or missing item.
3. **Do not average across sections** — a single critical failure pulls scores down hard.
4. **10 means zero issues** found after thorough checking — not "mostly fine".
5. **Penalties are cumulative** — apply every applicable penalty; do not skip.
6. **Auto-caps are hard limits** — if a cap triggers, the dimension cannot exceed that value.
7. **Verify before trusting** — when the READ claims something exists, open the file and check.
8. **Bias toward strictness** — when evidence is ambiguous, score lower not higher.
