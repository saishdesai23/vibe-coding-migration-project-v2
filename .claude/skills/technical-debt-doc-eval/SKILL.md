---
name: technical-debt-doc-eval
description: >
  Evaluate the quality of a populated Technical Debt Document produced by the
  technical-debt-doc skill. Use this skill whenever the user wants to score,
  assess, review, grade, or evaluate a TDD output against the source repository
  and/or template. Trigger on phrases like "evaluate the TDD", "score the
  technical debt document", "how good is this TDD", "review the tdd-generator
  output", "assess the TDD quality", or any request that involves judging how
  well a populated TDD reflects its source repository. Also trigger when both a
  completed TDD markdown file and a code repository are present and the user
  asks for feedback, a rating, or a quality check.
---

# Technical Debt Document Evaluator

Evaluates the quality of a Technical Debt Document against eight weighted dimensions using strict, evidence-based scoring. Produces a scored evaluation report with composite score, hard-fail gate checks, ranked issues, and a pass/fail verdict.

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   ├── Technical_Debt_Document_Template.md              ← input: original template (for D3)
│   └── Technical_Debt_Document_Evaluation_Template.md   ← input: eval report template
├── execution_guides/
│   └── Technical_Debt_Document_Guide.md                 ← input: extraction guide (enriches D1/D2/D5/D7)
├── outputs/
│   └── Technical_Debt_Document_<SystemName>.md           ← input: TDD under evaluation
├── evaluation_reports/
│   └── Technical_Debt_Document_Evaluation_Report_<SystemName>.md  ← output
└── <SourceRepo>/                                         ← input: source repo for ground truth
```

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | TDD under evaluation | `outputs/Technical_Debt_Document_<SystemName>.md` | Yes | The populated document to evaluate |
| 2 | Source repository | Path from invocation or ask user | Yes | Same repo used to generate the TDD — used for ground truth |
| 3 | TDD template | `templates/Technical_Debt_Document_Template.md` | Yes | Used to check template adherence (D3) |
| 4 | Extraction guide | `execution_guides/Technical_Debt_Document_Guide.md` | Yes | Enriches D1 evidence categories, D2 spot-checks, D5 consistency rules, D7 insight patterns |
| 5 | Eval report template | `templates/Technical_Debt_Document_Evaluation_Template.md` | Yes | Structural skeleton for the output report |

**System Name** = the source repo directory name (e.g., `MyApp/` → System Name is `MyApp`).

If inputs 1 or 2 are missing, ask the user before proceeding.

## Output

| Output | Path |
|---|---|
| Evaluation Report | `evaluation_reports/Technical_Debt_Document_Evaluation_Report_<SystemName>.md` |

If the calling agent provided an explicit output path, use that instead.

---

## Evaluation Dimensions

Scores are 1–10 (0.5 increments allowed). Weights are fixed.

| ID | Dimension | Weight | What it measures |
|---|---|---|---|
| D1 | Input Coverage | 20% | Did the TDD extract all relevant information from the repository? |
| D2 | Translation Accuracy | 20% | Are the TDD's factual claims correct? |
| D3 | Template Adherence | 15% | Is every section present and all placeholders filled? |
| D4 | Source Traceability | 12% | Can claims be traced to specific files? |
| D5 | Synthesis Quality | 12% | Are sections internally consistent? |
| D6 | Clarity & Readability | 10% | Are findings clear and unambiguous? |
| D7 | Insight & Value Add | 7% | Does the TDD surface non-obvious findings? |
| D8 | Actionability | 4% | Can an engineer act on Horizon 1 immediately? |

## Scoring Formula

```
Composite = (D1×0.20) + (D2×0.20) + (D3×0.15) + (D4×0.12)
          + (D5×0.12) + (D6×0.10) + (D7×0.07) + (D8×0.04)
```

## Pass/Fail Bands

| Band | Range | Meaning |
|---|---|---|
| **PASS** | 7.50–10.00 | Fit for downstream use without rework |
| **BORDERLINE** | 5.00–7.49 | Usable with targeted fixes |
| **FAIL** | 0.00–4.99 | Requires regeneration or major rework |

## Hard-Fail Gates

Check all five before calculating final composite. **Application order:** G3 first (may reduce D2), then calculate composite, then apply G1/G2/G4/G5 caps (use lowest if multiple trigger).

| Gate | Trigger | Effect |
|---|---|---|
| G1 — Accuracy floor | D2 < 5.0 | Composite capped at 4.99 (auto-FAIL) |
| G2 — Template floor | D3 < 5.0 | Composite capped at 4.99 (auto-FAIL) |
| G3 — Fabrication | Any spot-check `incorrect` on high-confidence claim | D2 capped at 5.5 |
| G4 — Traceability floor | D4 < 4.0 | Composite capped at 5.50 |
| G5 — Synthesis floor | D5 < 4.0 | Composite capped at 5.50 |

---

## Step-by-Step Process

### Step 1 — Load All References (once, in parallel)

Read these **in parallel**:

1. **TDD under evaluation** — `outputs/Technical_Debt_Document_<SystemName>.md`. As you read, build a **TDD Claims Register**:
   - Which D1–D17 dimensions are populated with repo-specific evidence (vs. generic/missing)
   - Count `file:line` references across the document
   - Count remaining `[placeholder]` or unfilled fields
   - Collect at least 10 spot-checkable factual claims (runtime version, LOC counts, package versions, test file count, CI pipeline existence, file:line refs)
   - Note Priority Score formula values for each D1–D17 (Severity, Blast Radius, Frequency → computed score)
   - Check §1 Executive Summary top 5 vs. §5 Top 10 alignment
   - Check §4 Master Scoring Matrix score distribution sums to 17
   - Check §6 Remediation Roadmap horizon placement vs. Priority Scores

2. **Extraction guide** — `execution_guides/Technical_Debt_Document_Guide.md`. Retain for:
   - D1: 14 bulk evidence categories (what scans the TDD should have run)
   - D2: specific grep patterns to verify claims against repo
   - D5: Cross-Section Consistency Rules (§10 of guide)
   - D7: per-dimension "What to look for" lists (expected findings)

3. **TDD template** — `templates/Technical_Debt_Document_Template.md`. Note required sections: Header, §1–§7, 17 dimensions, Master Scoring Matrix, Top 10 Findings, Remediation Roadmap (3 horizons), Appendix (A–E).

4. **Eval report template** — `templates/Technical_Debt_Document_Evaluation_Template.md`. Note placeholder names (used at write time only).

5. Note today's date.

### Step 2 — Build Ground Truth from Repository

**Do NOT run `find . -type f` on the entire repo.** Use targeted `Glob`/`Grep`:

**Pass 1 — Language detection:**
```bash
ls <repo>/package.json <repo>/pyproject.toml <repo>/pom.xml <repo>/*.csproj <repo>/go.mod <repo>/Cargo.toml <repo>/Gemfile <repo>/*.sln 2>/dev/null
```

**Pass 2 — Targeted verification** (use `Glob`/`Grep` tool, not bash):

Run a subset of the extraction guide's bulk evidence categories to build independent ground truth:

- **Runtime version**: grep for version files (`.nvmrc`, `TargetFramework`, `go `, `python_requires`)
- **Dependencies**: read manifest files, count direct dependencies
- **Test files**: glob for `test_*`, `*_test.*`, `*.spec.*`, `*.test.*` — count them
- **CI/CD pipelines**: glob for `.github/workflows/*.yml`, `Jenkinsfile`, `azure-pipelines.yml`
- **Security patterns** (from extraction guide §D9): grep for SQL injection candidates, hardcoded credentials, weak crypto
- **Error handling**: grep for empty catch blocks, logging framework usage
- **LOC spot-check**: read 3 largest files, verify line counts

Record ground truth values for comparison against TDD claims.

### Step 3 — Score Each Dimension

**Do not re-read any reference files.** Use what was loaded in Step 1.

**Scoring principle:** Start at ceiling from threshold table. Apply every applicable deduction. Floor is 0.0. Round to one decimal place.

---

#### D1 — Input Coverage (20%)

Check: Are all 17 dimensions populated with repo-specific evidence?

| Ceiling | Condition |
|---|---|
| 10 | 0 missing dimensions, 0 generic phrases, ≥ 25 file:line refs |
| 9 | 0 missing dims, ≤ 1 generic phrase, ≥ 20 file:line refs |
| 7 | ≤ 2 missing dims, ≤ 3 generic phrases, ≥ 10 file:line refs |
| 5 | ≤ 4 missing dims, ≤ 6 generic phrases |
| 3 | ≤ 8 missing dims |
| 1 | > 8 missing dims |

**Deductions:** −1.0 per missing dimension; −0.5 per generic template phrase; −1.0 if §7B thin; −0.5 per D11/D12 without repo-specific evidence; −1.0 if §2.4 lists <50% of actual deps; −0.5 per dimension with ≤2 evidence bullets (max −3.0).

**Extraction guide enrichment:** Verify the TDD ran all 14 bulk evidence categories. Flag any category the guide specifies but the TDD shows no evidence of scanning (e.g., concurrency patterns in a Go repo, observability in a web service).

---

#### D2 — Translation Accuracy (20%)

Spot-check **at least 5 factual claims** against the repo using `Grep`/`Glob` (replaces Python scripts):

1. Runtime version (§2.2, D1) → check manifest files
2. Package versions (§2.4) → check lock files
3. LOC counts (§2.1, §7A) → verify top-3 largest files
4. Test file count/framework (§2.7, D6) → glob for test files
5. CI/CD pipeline existence (D10, §7E) → check for workflow files

For each: verdict = `correct`, `incorrect`, or `unverifiable`.

| Ceiling | Condition |
|---|---|
| 10 | 0 incorrect, 0 unverifiable |
| 9 | 0 incorrect, ≤ 1 unverifiable |
| 6.5 cap | 1 incorrect |
| 4.5 cap | 2 incorrect |
| 2.5 cap | ≥ 3 incorrect |

**Deductions:** −2.0 per incorrect; −0.5 per unverifiable; −0.5 per Priority Score formula error; −1.5 per phantom file:line ref (max −4.5). **G3:** any incorrect on high-confidence claim → D2 capped at 5.5.

**Extraction guide enrichment:** Use the guide's specific grep patterns (e.g., SQL injection, credential, error handling patterns) to verify D7/D9 claims against the actual repo.

---

#### D3 — Template Adherence (15%)

Compare TDD structure against template:

| Ceiling | Condition |
|---|---|
| 10 | 0 placeholders, 0 missing sections/dims, all 3 horizons |
| 9 | 0 placeholders, 0 missing sections/dims |
| 7 | 3–5 placeholders, 0 missing sections/dims |
| 5 | 6–10 placeholders OR 1 missing dimension |
| 3 | 11–20 placeholders OR 2–4 missing dimensions |
| 1 | > 20 placeholders OR ≥ 5 missing dimensions |

**Deductions:** −0.3 per unfilled placeholder; −1.5 per missing top-level section; −0.5 per missing dimension; −0.5 per missing Top 10 row (max −2.0); −0.5 per missing Matrix row (max −2.0); −1.0 per missing horizon.

---

#### D4 — Source Traceability (12%) — Gate G4

Can claims be traced to specific files?

| Ceiling | Condition |
|---|---|
| 10 | ≥ 30 file:line refs, all confirmed |
| 9 | ≥ 25 refs, all confirmed |
| 7 | 15–24 refs, ≤ 1 unverifiable |
| 5 | 8–14 refs |
| 3 | 3–7 refs |
| 1 | < 3 refs |

**Deductions:** −1.0 per unverifiable spot-check with no citation; −1.5 if D7/D9 assert vulnerabilities without file:line. **G4:** D4 < 4.0 → composite capped at 5.50.

---

#### D5 — Synthesis Quality (12%) — Gate G5

Are sections internally consistent?

| Ceiling | Condition |
|---|---|
| 10 | 0 violations, causal dependency chain |
| 9 | 0 violations |
| 7 | 1 violation |
| 5 | 2–3 violations |
| 3 | 4–6 violations |
| 1 | 7+ violations OR contradicting sections |

**What to check:**
- §1 Executive Summary top 5 = first 5 of §5 Top 10
- §5 rows sorted by Priority Score descending (D9 tiebreak)
- §6 H1 items all Priority ≥ 12, Effort ≤ M
- §4 Score Distribution sums to 17
- Priority Score formula: `(Severity × 2) + Blast Radius + Frequency` correct for all D1–D17
- Key Dependency Chain is causal (not just a sorted list)

**Deductions:** −0.5 per formula error; −1.0 per misclassified horizon item; −0.5 per misordered §5 row; −1.0 per §1 mismatch; −1.5 if dependency chain is just a sorted list. **G5:** D5 < 4.0 → composite capped at 5.50.

**Extraction guide enrichment:** Verify the Cross-Section Consistency Rules from the guide's §10 are satisfied.

---

#### D6 — Clarity & Readability (10%)

Sample 8 findings across dimensions. Count how many have all three parts: **What** (the problem) + **Why** (the impact) + **Where** (file:line).

| Ceiling | Condition |
|---|---|
| 10 | 8/8 have What+Why+Where |
| 9 | 7/8 |
| 7 | 6/8 |
| 5 | 4/8 |
| 3 | 3/8 |
| 1 | ≤ 2/8 |

**Deductions:** −0.5 per vague/padded finding; −1.0 if Executive Summary bullets are generic.

---

#### D7 — Insight & Value Add (7%)

Count non-obvious insights: cascade risks, hidden dependencies, aggregate quantifications, systemic root causes.

| Ceiling | Condition |
|---|---|
| 10 | ≥ 4 non-obvious insights + causal chain |
| 9 | ≥ 3 with repo-specific evidence |
| 7 | 2 genuine insights; repo-specific recommendations |
| 4 | Accurate but mechanical; generic recommendations |
| 2 | Purely mechanical extraction |
| 1 | No analytical contribution |

**Deductions:** −1.0 per generic recommendation; −0.5 per non-causal dependency chain.

**Extraction guide enrichment:** The guide's per-dimension "What to look for" lists define expected findings. Verify the TDD surfaced findings the guide's patterns would catch (e.g., did D9 find the injection patterns the guide specifies? Did D11 check concurrency patterns?). Flag missed insights.

---

#### D8 — Actionability (4%)

Check Horizon 1 items for 5 required parts: **verb**, **file**, **definition of done**, **effort**, **prerequisite**.

| Ceiling | Condition |
|---|---|
| 10 | 100% of H1 items have all 5 parts |
| 8 | ≥ 80% |
| 6 | 60–79% |
| 4 | 40–59% |
| 2 | 20–39% |
| 1 | < 20% |

**Deductions:** −0.5 per unactionable H1 item; −0.5 per missing §5 column.

---

### Step 4 — Calculate Composite and Apply Gates

```
1. Apply G3 cap to D2 if triggered (D2 ≤ 5.5)
2. Calculate: Composite = (D1×0.20) + (D2×0.20) + (D3×0.15) + (D4×0.12)
                        + (D5×0.12) + (D6×0.10) + (D7×0.07) + (D8×0.04)
3. Apply gate caps (use LOWEST if multiple trigger):
   - G1: if D2 < 5.0 → Composite = min(Composite, 4.99)
   - G2: if D3 < 5.0 → Composite = min(Composite, 4.99)
   - G4: if D4 < 4.0 → Composite = min(Composite, 5.50)
   - G5: if D5 < 4.0 → Composite = min(Composite, 5.50)
4. Determine band: ≥ 7.50 = PASS, 5.00–7.49 = BORDERLINE, < 5.00 = FAIL
```

### Step 5 — Populate Evaluation Report

Use `templates/Technical_Debt_Document_Evaluation_Template.md` as the structural skeleton. Fill every placeholder.

**Fixed values:**

| Placeholder | Value |
|---|---|
| `{{OUTPUT_FILE}}` | `Technical_Debt_Document_<SystemName>` |
| `{{CODE_REPO}}` | Name of the repository directory |
| `{{EVAL_DATE}}` | Today's date YYYY-MM-DD |

**Evidence rules:** Every evidence cell must cite specific content (section name, file:line, quoted claim, count, spot-check verdict). "Generally accurate" is not acceptable.

**Issue table rules:** Each row: Severity (CRITICAL/MAJOR/MINOR), Dimension (D#), Issue (what's wrong, citing section), Fix (what correct content should be). Up to 5 rows, ranked CRITICAL → MAJOR → MINOR.

**Strengths:** Exactly 3 bullet points, each one sentence with evidence.

**Conclusion:** 2–3 sentences: (1) what the TDD got right, (2) what must be fixed, (3) whether it is fit for use by the design-document skill.

Remove the Placeholder Reference section before saving.

### Step 6 — Write Output

```bash
mkdir -p evaluation_report
# Write to: evaluation_reports/Technical_Debt_Document_Evaluation_Report_<SystemName>.md
```

Confirm the resolved output path to the user before writing.

### Step 7 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "evaluation_reports/Technical_Debt_Document_Evaluation_Report_<SystemName>.md"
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
| `Grep`/`Glob` spot-checks replace non-existent Python scripts | No failed tool calls, more reliable verification |
| Dimension scoring criteria inlined in SKILL.md | Guide is supplementary only |
| Eval template as skeleton at write time | ~94 lines freed from context |
| Extraction guide enriches D1/D2/D5/D7 | Better scoring precision, same 8 dimensions |

## Scoring Principles

1. **Score what is present**, not what was attempted.
2. **Every score requires specific evidence** — file name, section reference, quoted claim, or count.
3. **Do not average across sections** — a single critical failure pulls scores down hard.
4. **10 means zero issues** after thorough checking.
5. **Penalties are cumulative** — apply every applicable penalty; do not skip.
6. **Auto-caps are hard limits** — dimension cannot exceed cap value.
7. **Verify before trusting** — when the TDD claims something, check it.
8. **Bias toward strictness** — when evidence is ambiguous, score lower.

## Pre-Delivery Checklist

- [ ] All 8 dimension scores assigned with one-sentence evidence
- [ ] All deductions applied exactly as stated
- [ ] G3 checked before composite; G1/G2/G4/G5 checked after
- [ ] Composite correct to 2 decimal places
- [ ] Band matches composite (PASS ≥ 7.50, BORDERLINE 5.00–7.49, FAIL < 5.00)
- [ ] Exactly 3 strengths with evidence
- [ ] Issues table 1–5 rows ranked CRITICAL → MAJOR → MINOR
- [ ] Conclusion covers: what's right, what's wrong, fitness for downstream use
- [ ] No `{{placeholder}}` text remains
- [ ] Placeholder Reference section removed
