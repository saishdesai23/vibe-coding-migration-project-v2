---
name: arch-standard-doc-eval
description: >
  Evaluate the quality of an Architecture Standards Document produced by the
  arch-standard-doc skill. Use this skill whenever the user wants to test,
  benchmark, measure, or evaluate the quality of an ASD output. Triggers on
  phrases like "evaluate the ASD", "score the architecture standards document",
  "how good is this ASD", "review the arch-standard-doc output", "assess the
  ASD quality", or any request to measure how well a populated ASD reflects
  its reference documentation and template.
---

# Architecture Standards Document Evaluator

Evaluates the quality of a populated Architecture Standards Document against five weighted dimensions using evidence-based scoring. Produces a scored evaluation report.

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   └── Architecture_Standards_Document_Template.md              ← input: original template (for D2)
├── execution_guides/
│   └── Architecture_Standards_Document_Guide.md                 ← input: extraction guide (for D3/D4/D5)
├── outputs/
│   └── Architecture_Standards_Document_<Framework>.md           ← input: ASD under evaluation
├── evaluation_reports/
│   └── Architecture_Standards_Document_Evaluation_Report_<Framework>.md  ← output
└── <SourceRepo>/
    └── Architecture_Documentation.md                            ← input: language declaration + reference URLs
```

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | ASD under evaluation | `outputs/Architecture_Standards_Document_<Framework>.md` | Yes | The populated document to evaluate |
| 2 | Architecture Documentation | `<SourceRepo>/Architecture_Documentation.md` | Yes | First line declares language/framework; remaining lines are reference URLs used to verify content fidelity (D3) |
| 3 | ASD template | `templates/Architecture_Standards_Document_Template.md` | Yes | Used to check structural completeness (D2) |
| 4 | Extraction guide | `execution_guides/Architecture_Standards_Document_Guide.md` | Yes | Enriches D3 (content source mapping), D4 (expected technology items), D5 (prescribed sources/concepts/fallbacks) |

**Framework** = derived from first line of `Architecture_Documentation.md` (e.g., `TypeScript/React` → `React`).

If input 1 or 2 is missing, ask the user before proceeding.

## Output

| Output | Path |
|---|---|
| Evaluation Report | `evaluation_reports/Architecture_Standards_Document_Evaluation_Report_<Framework>.md` |

If the calling agent provided an explicit output path, use that instead.

---

## Evaluation Dimensions

Scores are 0–10 (whole integers). Weights are fixed.

| # | Dimension | Weight | What it measures |
|---|---|---|---|
| D1 | Technology Detection | 10% | Correct identification from first line, announced before work, consistent use throughout |
| D2 | Structural Completeness | 20% | All 14 sections + Glossary + Appendix A present; no empty sections; no residual `[placeholder]` tokens |
| D3 | Content Fidelity | 30% | Content grounded in fetched reference material; claims traceable to specific URLs; fallback content labelled |
| D4 | Technology Specificity | 25% | Sections reference actual primitives, APIs, libraries, and patterns — not generic boilerplate |
| D5 | Extraction Guide Compliance | 15% | Content per section matches what the guide prescribes: correct sources, correct concepts, correct fallbacks |

## Scoring Formula

```
Composite = (D1 × 0.10 + D2 × 0.20 + D3 × 0.30 + D4 × 0.25 + D5 × 0.15) × 10
```

Result is 0–100.

| Range | Grade | Meaning |
|---|---|---|
| 90–100 | Excellent | Production-ready; minor polish only |
| 75–89 | Good | Solid; a few sections need deeper content or better sourcing |
| 60–74 | Adequate | Usable but significant gaps in fidelity or specificity |
| 40–59 | Poor | Structural or content issues undermine usefulness |
| 0–39 | Failing | Not fit for purpose |

---

## Step-by-Step Process

### Step 1 — Load All References (once, in parallel)

Read these **in parallel**:

1. **ASD under evaluation** — `outputs/Architecture_Standards_Document_<Framework>.md`. As you read, note:
   - Technology name used in title and throughout
   - Which of the 14 sections + Glossary + Appendix A are present
   - Remaining `[placeholder]` tokens
   - Technology-specific items per section (actual APIs, libraries, patterns named)
   - Content that appears sourced from official docs vs. generic boilerplate

2. **Architecture Documentation** — `<SourceRepo>/Architecture_Documentation.md`. Parse:
   - First line: declared language/framework
   - Remaining lines: reference URLs (these are what the ASD should have fetched)

3. **ASD template** — `templates/Architecture_Standards_Document_Template.md`. Note expected section structure: 14 sections + Glossary + Appendix A.

4. **Extraction guide** — `execution_guides/Architecture_Standards_Document_Guide.md`. Retain for:
   - D3: per-section "Primary source" URLs and "What to extract" fields
   - D4: technology-specific items each section should contain (e.g., React hooks for §4, `useMemo` for §9)
   - D5: prescribed sources, concepts, and fallback rules per section

5. Note today's date.

### Step 2 — Spot-Check Content Fidelity

For D3 scoring, spot-check **3–4 reference URLs** from `Architecture_Documentation.md` using `WebFetch`:

- Fetch 3–4 of the most architecturally relevant URLs (design philosophy, rules, API reference)
- For each fetched page, check whether the ASD's corresponding section contains content that is clearly derived from it (specific APIs, quoted rules, official patterns)
- Note which sections have content traceable to URLs vs. content that appears to be generic knowledge

This is a spot-check, not a full re-fetch of all URLs.

### Step 3 — Score Each Dimension

**Do not re-read any reference files.** Use what was loaded in Step 1.

---

#### D1 — Technology Detection (10%)

| Score | Criteria |
|---|---|
| 10 | Technology read from first line of `Architecture_Documentation.md`; `[Framework]` used consistently in title, filename, all section headers |
| 7–9 | Correct detection but minor inconsistency (e.g., "ReactJS" vs "React" in different places) |
| 4–6 | Technology detected correctly but inferred from URLs instead of first line |
| 1–3 | Technology partially detected or wrong framework identified |
| 0 | Technology not detected or completely wrong |

---

#### D2 — Structural Completeness (20%)

Compare ASD against template structure:

| Score | Criteria |
|---|---|
| 10 | All 14 sections + Glossary + Appendix A present; every section has substantive content (≥3 sentences); zero `[placeholder]` tokens |
| 7–9 | All sections present; 1–2 thin sections or 1–2 residual placeholders |
| 4–6 | 1–3 sections missing or 3+ sections are empty stubs |
| 1–3 | Major structural gaps; multiple sections missing or template largely unfilled |
| 0 | Output does not resemble the ASD template structure |

---

#### D3 — Content Fidelity (30%)

Sample **Sections 1, 3, 4, 5, 7, 9, 10, 12** (the 8 sections most likely to have fetchable content):

| Score | Criteria |
|---|---|
| 10 | ≥6 of 8 sampled sections contain content clearly derived from fetched reference docs (cites specific APIs, quotes rules, references official patterns); fallback content explicitly labelled |
| 7–9 | 4–5 of 8 grounded in reference material; some fallback unlabelled |
| 4–6 | 2–3 of 8 grounded; most content appears to be general knowledge |
| 1–3 | Content almost entirely generic; no evidence of reference URL content being used |
| 0 | Content fabricated or contradicts official documentation |

**Extraction guide enrichment:** Use the guide's "Primary source" field per section to know which URL should have provided which content. Check if the ASD section matches the guide's "What to extract" items.

---

#### D4 — Technology Specificity (25%)

For each of the 14 sections, check whether it names **actual technology-specific items** (not generic terms):

| Score | Criteria |
|---|---|
| 10 | ≥12 of 14 sections reference technology-specific primitives, tools, libraries, or conventions |
| 7–9 | 9–11 sections are technology-specific |
| 4–6 | 5–8 sections are technology-specific; remaining use only generic language |
| 1–3 | 2–4 sections are technology-specific |
| 0 | No technology-specific content; document could apply to any framework |

**Extraction guide enrichment:** The guide's technology-specific mappings (e.g., React hooks for §4, `useMemo`/`useCallback` for §9, Vitest for §10) define what items each section should contain. Check against these expectations.

---

#### D5 — Extraction Guide Compliance (15%)

Cross-reference the ASD against the extraction guide. For each section, check:
- Were the **prescribed source URLs** consulted (per guide's "Primary source")?
- Were the **correct concepts** extracted (per guide's "What to extract")?
- Where official docs were sparse, was the **correct fallback** applied (per guide's "Fallback")?

| Score | Criteria |
|---|---|
| 10 | ≥12 of 14 sections match guide prescriptions (correct sources, concepts, fallbacks) |
| 7–9 | 9–11 sections comply; minor deviations in source selection or fallback labelling |
| 4–6 | 5–8 sections comply; several use wrong sources or miss prescribed concepts |
| 1–3 | 2–4 sections comply; guide largely ignored |
| 0 | No evidence the extraction guide was followed |

---

### Step 4 — Calculate Composite Score

```
Composite = (D1 × 0.10 + D2 × 0.20 + D3 × 0.30 + D4 × 0.25 + D5 × 0.15) × 10
```

Map to grade: Excellent (90–100), Good (75–89), Adequate (60–74), Poor (40–59), Failing (0–39).

### Step 5 — Write Evaluation Report

Write the report using this structure:

```markdown
# [Framework] — Architecture Standards Document Evaluation Report

**Document:** Architecture_Standards_Document_<Framework>.md
**Framework:** <Framework>
**Date:** YYYY-MM-DD

---

## Scorecard

| # | Dimension | Weight | Score | Weighted | Evidence | Deductions |
|---|---|---|---|---|---|---|
| D1 | Technology Detection | 10% | X/10 | X.XX | [evidence] | [deductions or "None"] |
| D2 | Structural Completeness | 20% | X/10 | X.XX | [evidence] | [deductions or "None"] |
| D3 | Content Fidelity | 30% | X/10 | X.XX | [evidence] | [deductions or "None"] |
| D4 | Technology Specificity | 25% | X/10 | X.XX | [evidence] | [deductions or "None"] |
| D5 | Extraction Guide Compliance | 15% | X/10 | X.XX | [evidence] | [deductions or "None"] |

---

## Composite Score

**XX / 100 — [Grade]**

---

## Strengths

- [Strength 1 with evidence]
- [Strength 2 with evidence]
- [Strength 3 with evidence]

---

## Improvement Areas

- [Issue 1 — dimension, what's wrong, what to fix]
- [Issue 2]
- [Issue 3]

---

## Conclusion

[2–3 sentences: overall grade, strongest dimension, single biggest improvement opportunity]
```

### Step 6 — Save Output

```bash
mkdir -p evaluation_report
# Write to: evaluation_reports/Architecture_Standards_Document_Evaluation_Report_<Framework>.md
```

Confirm the resolved output path to the user before writing.

### Step 7 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "evaluation_reports/Architecture_Standards_Document_Evaluation_Report_<Framework>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the report ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-generate the truncated section and append it.

3. **Score completeness** — Grep the written file for all dimension scores (D1 through D5). Every dimension must have a numeric score. Verify the composite score is present and calculated correctly.

4. **Placeholder scan** — Search the written file for any remaining `{{placeholder}}` markers. Each found marker is a completeness failure — go back and fill it with actual data.

5. **Evidence check** — Verify that each scored dimension includes at least one evidence citation. A score without evidence is not valid.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete evaluation as final output.

---

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| All inputs read once in parallel (Step 1) | No sequential bottleneck |
| Spot-check 3–4 URLs instead of re-fetching all (Step 2) | ~70% fewer WebFetch calls |
| Extraction guide enriches D3/D4/D5 at correct path | No broken file references |
| Standalone evaluator (not a benchmarking loop) | Simpler workflow, no subagent spawning |
| Report structure inline (no separate template file needed) | One fewer file to load |
| No `evals/` directory dependency | Works on any single ASD output |

## Scoring Principles

1. **Score what is present**, not what was attempted.
2. **Every score requires specific evidence** — section names, quoted content, URL traces, or missing items.
3. **10 means zero issues** after thorough checking.
4. **Bias toward strictness** — when evidence is ambiguous, score lower.
5. **Verify before trusting** — spot-check content claims against fetched URLs.
