---
name: design-document-eval
description: >
  Evaluate the quality of a Design Document (DD) produced by the design-document
  skill against its inputs (coding standards rules, READ, TDD, source repo, DD
  Template) using eight weighted dimensions with critical gates, penalty rules,
  and fabrication detection. Produces a scored evaluation report with a composite
  score and pass/fail verdict. Trigger on phrases like "evaluate the DD", "score
  the design document", "how good is this DD", "review the design-document output",
  "assess the DD quality", or any request to measure how well a populated DD
  reflects its source inputs and is ready for code generation.
---

# Design Document Evaluator

Evaluate a populated Design Document against eight weighted dimensions using strict, evidence-based scoring. Produces a scored evaluation report.

## Invocation Format

```
/design-document-eval <SourceRepo>, <Framework>, <Language>
```

- **SourceRepo** = path to the source code directory. The directory name becomes the **System Name**.
- **Framework** = the target framework name (e.g., `React`, `Django`, `Spring`).
- **Language** = the target language (e.g., `TypeScript`, `Python`, `Java`).

All three parameters are **required**. If any is missing, ask the user before proceeding.

The Framework and Language determine which coding standards rules directory to load (same resolution as the design-document skill).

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

If the resolved rules directory does not exist, inform the user and ask how to proceed.

## Directory Layout

```
<ProjectRoot>/
├── .claude/
│   └── rules/
│       └── <role>/                                                 ← coding standards (replaces ASD)
│           ├── coding-standards/
│           ├── styling-guide/
│           ├── architecture-standards/
│           └── anti-patterns/
├── templates/
│   ├── Design_Document_Template.md                                 ← input: DD template (for D3)
│   └── Design_Document_Evaluation_Template.md                      ← input: eval report template
├── execution_guides/
│   └── Design_Document_Guide.md                                    ← input: extraction guide (enriches D1/D4/D5/D7)
├── outputs/
│   ├── Reverse_Engineered_Analysis_Document_<SystemName>.md        ← input: READ
│   ├── Technical_Debt_Document_<SystemName>.md                     ← input: TDD
│   └── Design_Document_<SystemName>.md                             ← input: DD under evaluation
├── evaluation_reports/
│   └── Design_Document_Evaluation_Report_<SystemName>.md           ← output
└── <SourceRepo>/                                                    ← input: source repo
```

## Inputs

| # | Input | Path | Required | Description |
|---|---|---|---|---|
| 1 | DD under evaluation | `outputs/Design_Document_<SystemName>.md` | Yes | The populated document to evaluate |
| 2 | Coding Standards Rules | `.claude/rules/<role>/` (resolved from Framework + Language) | Yes | Target technology contract — coding standards, architecture standards, styling guide, anti-patterns. **Replaces the deprecated ASD.** |
| 3 | READ | `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` | Yes | Source system blueprint |
| 4 | TDD | `outputs/Technical_Debt_Document_<SystemName>.md` | Yes | Catalogued risks and defects |
| 5 | Source repository | `<SourceRepo>/` path from invocation | Yes | Original source code |
| 6 | DD template | `templates/Design_Document_Template.md` | Yes | Template the DD was generated from (for D3) |
| 7 | Extraction guide | `execution_guides/Design_Document_Guide.md` | Yes | Per-section input mapping and quality rules (enriches D1/D4/D5/D7). References coding standards rules directly. |
| 8 | Eval report template | `templates/Design_Document_Evaluation_Template.md` | Yes | Structural skeleton for output report |

If any of inputs 1–5 are missing, ask the user before proceeding.

> **ASD compatibility:** If an ASD file exists at `outputs/Architecture_Standards_Document_<Framework>.md` (from the deprecated approach), it may be used as supplementary validation data but is **not required**. The coding standards rules are the primary technology reference.

## Output

| Output | Path |
|---|---|
| Evaluation Report | `evaluation_reports/Design_Document_Evaluation_Report_<SystemName>.md` |

If the calling agent provided an explicit output path, use that instead.

---

## Evaluation Dimensions

Scores are **whole integers only** (1–10). Weights sum to 100%.

| ID | Dimension | Weight | Critical | What it measures |
|---|---|---|---|---|
| D1 | Input Coverage | 20% | Yes | Did the DD extract all relevant content from all inputs (READ, TDD, coding standards rules)? |
| D2 | Translation Accuracy | 20% | Yes | Are facts, entities, relationships, and logic correctly represented? |
| D3 | Template Adherence | 15% | Yes | Is every template section fully populated with no placeholders? |
| D4 | Source Traceability | 10% | | Can every claim be traced to a specific input via `[Source: ...]` tags? |
| D5 | Synthesis Quality | 12% | | Were all inputs intelligently reconciled, not treated in isolation? |
| D6 | Clarity & Readability | 8% | | Can a developer act on the DD without consulting original inputs? |
| D7 | Actionability | 10% | | Can a code-generation agent produce working code from the DD alone? |
| D8 | Insight & Value Add | 5% | | Did the DD surface non-obvious patterns or architectural reasoning? |

## Scoring Formula

```
Composite = (D1 × 0.20) + (D2 × 0.20) + (D3 × 0.15) + (D4 × 0.10)
          + (D5 × 0.12) + (D6 × 0.08) + (D7 × 0.10) + (D8 × 0.05)
```

## Critical Dimension Gate

D1, D2, D3 are **critical**. If any scores below **5** → `GATE_STATUS = FAIL`, composite capped at **4.0**.

## Fabrication Detection

Check for content not traceable to any input:
1. Sample 10 entity/rule/operation references in DD — verify each exists in READ
2. Check all technology choices in DD §1.2 against coding standards rules (verify each library/tool is documented in `coding-standards/`, `architecture-standards/`, or `styling-guide/` files)
3. Check all TDD mitigations in DD §7.4 against actual TDD item IDs
4. Check anti-pattern compliance — verify DD does not prescribe patterns documented in `anti-patterns/*.md`
5. Flag untraceable content as **fabrication**

**Fabrication penalty:** −1 per fabricated item on D2. If 3+ fabrications → D2 auto-capped at 4.

## Scoring Bands

| Score | Band | Meaning |
|---|---|---|
| 9–10 | Exceptional | Immediately usable for code generation |
| 7–8 | Strong | Minor gaps only |
| 5–6 | Adequate | Noticeable gaps; fix before code generation |
| 3–4 | Weak | Material omissions; needs significant rework |
| 1–2 | Failing | Cannot be used as-is |

---

## Step-by-Step Process

### Step 1 — Load All References (once, in parallel)

Read these **in parallel**:

1. **DD under evaluation** — `outputs/Design_Document_<SystemName>.md`. Build a **DD Claims Register**:
   - Count entities in §3.1, rules in §4.3, screens in §4.1/4.2/5.1, operations in §6.1/6.2, roles in §7.2
   - Count TDD Critical/High items mitigated in §1.3/§7.4
   - Count tech stack rows in §1.2
   - Count feature modules in §2.2
   - Count template sections present, remaining `[placeholder]` strings
   - Collect at least 15 checkable claims for spot-checking

2. **READ** — `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md`. Count:
   - L2 entities (list names), L3 rules (list RULE-x IDs), L4 screens (list SCR-xx IDs), L5 operations (list OP-xx IDs), L6 roles (list names)

3. **TDD** — `outputs/Technical_Debt_Document_<SystemName>.md`. Count:
   - Critical items (list IDs), High items (list IDs)

4. **Coding Standards Rules** — Read all files in `.claude/rules/<role>/`. Record:
   - Approved technology stack (libraries, versions from `architecture-standards/ci-cd.md`)
   - Mandated folder structure (from `architecture-standards/project-structure.md`)
   - Naming conventions (from `coding-standards/typescript.md` or language-specific file)
   - Testing thresholds (from `coding-standards/testing.md`)
   - Anti-patterns to check against (from `anti-patterns/*.md`)
   - Component patterns (from `coding-standards/react-components.md` or framework-specific file)
   - State management rules (from `coding-standards/state-management.md`)
   - Security requirements (from `architecture-standards/security.md`)

5. **DD template** — `templates/Design_Document_Template.md`. Count:
   - `##`/`###` section headings, `[placeholder]` strings, Appendix A checkboxes

6. **Extraction guide** — `execution_guides/Design_Document_Guide.md`. Retain for:
   - D1: per-section "Primary inputs" mapping (which input feeds which DD section)
   - D4: prescribed `[Source: ...]` citation format per section
   - D5: per-section quality rules for cross-input reconciliation
   - D7: per-section actionability criteria
   - The guide directly references coding standards rules files

7. **Eval report template** — `templates/Design_Document_Evaluation_Template.md`. Note placeholder names (used at write time only).

8. Note today's date.

### Step 2 — Lightweight Repo Spot-Check

**Do NOT run full `find` scan.** Use `Glob`/`Grep`:
- List top-level feature modules/directories
- Note entry points and config files
- Spot-check 2–3 key files if discrepancies suspected

### Step 3 — Run Fabrication Detection

Execute fabrication checks:
1. Sample 10 entity/rule/operation references → verify each exists in READ
2. Check DD §1.2 technology choices → verify each is documented in the coding standards rules files (`architecture-standards/ci-cd.md` dependency list, `coding-standards/state-management.md`, `architecture-standards/data-fetching.md`, etc.)
3. Check DD §1.3/§7.4 TDD mitigation IDs → verify each exists in TDD
4. Check DD §4.3/§4.4 design patterns → verify none match documented anti-patterns in `anti-patterns/*.md`
5. Record fabrication count and apply D2 penalty

### Step 4 — Score Each Dimension

**Do not re-read any reference files.** Use what was loaded in Step 1.

**Scoring rules:** Whole integers only (1–10). Every score requires at least two specific pieces of evidence. Apply all penalties cumulatively. 10 means zero issues. Bias toward strictness.

---

#### D1 — Input Coverage (20%) — CRITICAL

Compare DD Claims Register against input baselines:

| Check | Source |
|---|---|
| L2 entities in READ → DD §3.1 | List missing by name |
| L3 rules (RULE-x) in READ → DD §4.3 | List missing IDs |
| L4 screens (SCR-xx) in READ → DD §4.1/4.2/5.1 | List missing IDs |
| L5 operations (OP-xx) in READ → DD §6.1/6.2 | List missing IDs |
| L6 roles in READ → DD §7.2 | List missing names |
| Critical TDD items → DD §1.3/§7.4 mitigations | List unmitigated |
| High TDD items → DD §1.3/§7.4 | List unmitigated |
| Coding standards tech stack → DD §1.2 | List missing categories (compare against `architecture-standards/ci-cd.md` and `coding-standards/state-management.md` libraries) |
| Template sections → DD | List missing |

**Penalties:** −1 per missing READ entity; −2 per unmitigated Critical TDD item; −1 per unmitigated High TDD item; −2 if tech stack missing 3+ categories from rules. **Auto-cap:** entire READ layer absent → cap at 3.

**Extraction guide enrichment:** Verify each DD section drew from the correct input per the guide's "Primary inputs" field.

| Score | Criteria |
|---|---|
| 10 | Zero gaps across all inputs |
| 8–9 | 1–2 minor omissions; no Critical/High gaps |
| 7 | Up to 2 missing screens, 3 missing rules, or 1 missing High TDD item |
| 5–6 | READ layer partially covered, or 2+ High TDD items unmitigated |
| 3–4 | Entire READ layer absent, or all Critical TDD items unmitigated |
| 1–2 | Most inputs ignored |

---

#### D2 — Translation Accuracy (20%) — CRITICAL

Spot-check **at least 10 claims** across DD sections against source inputs:
- At least 3 entity type definitions (DD §3.1 vs. READ-L2)
- At least 2 business rule implementations (DD §4.3 vs. READ-L3)
- At least 2 technology choices (DD §1.2 vs. coding standards rules — verify library names and versions against `architecture-standards/ci-cd.md`, `coding-standards/state-management.md`, etc.)
- At least 2 TDD mitigations (DD §1.3/§7.4 vs. TDD item IDs)
- At least 1 repo cross-check (DD §2.2 feature modules vs. repo)

**Penalties:** −1 per fabricated item (from Step 3); −1 per incorrect spot-check. **Auto-cap:** 3+ fabrications → D2 capped at 4.

Report: `checked: X, correct: Y, fabricated: Z, error rate: W%`.

---

#### D3 — Template Adherence (15%) — CRITICAL

Compare DD structure against `templates/Design_Document_Template.md`:

| Score | Criteria |
|---|---|
| 10 | All sections present; zero `[placeholder]` tokens; all tables populated |
| 7–9 | All sections present; 1–3 residual placeholders or thin sections |
| 5–6 | 1–2 sections missing or 4–6 residual placeholders |
| 3–4 | 3+ sections missing or 7+ placeholders |
| 1–2 | Template structure not recognizable |

**Penalties:** −0.5 per unfilled placeholder; −1.5 per missing top-level section; −1.0 per missing Appendix A checkbox.

---

#### D4 — Source Traceability (10%)

Check `[Source: ...]` citation coverage. The DD should use `[Source: Rules-<subdir>/<file>]` format for rules references (or `[Source: ASD-§X]` if generated via the deprecated approach — both are acceptable):

| Score | Criteria |
|---|---|
| 10 | Every non-trivial claim has a `[Source: Rules-...]`, `[Source: READ-LN]`, `[Source: TDD-DN]`, or `[Source: repo-<file>]` tag |
| 7–9 | 80%+ claims cited; minor gaps |
| 5–6 | 60–79% cited |
| 3–4 | 40–59% cited |
| 1–2 | Most claims uncited |

**Extraction guide enrichment:** Verify citations follow the guide's prescribed input mapping per section (e.g., §3.1 cites READ-L2, §1.2 cites coding standards rules). Accept both `Rules-*` and `ASD-§*` citation formats.

---

#### D5 — Synthesis Quality (12%)

Were all inputs intelligently reconciled?

| Check | What to verify |
|---|---|
| Rules ↔ READ reconciliation | DD maps READ source constructs to target patterns prescribed by coding standards rules |
| TDD ↔ DD mitigations | Mitigations use rules-mandated technology (from `architecture-standards/security.md`, `coding-standards/error-handling.md`, etc.), not generic advice |
| READ ↔ repo consistency | DD notes discrepancies where repo contradicts READ |
| Cross-section coherence | §1.2 tech choices consistent with §2.3 folder structure, §4.3 patterns, §6.1 service design |
| Anti-pattern avoidance | DD patterns do not conflict with documented anti-patterns in `anti-patterns/*.md` |

| Score | Criteria |
|---|---|
| 10 | All inputs reconciled; cross-references consistent; conflicts surfaced; no anti-patterns prescribed |
| 7–9 | Mostly reconciled; 1–2 minor inconsistencies |
| 5–6 | Some sections treat inputs in isolation; 2–3 inconsistencies |
| 3–4 | Significant isolation; sections contradict each other |
| 1–2 | No evidence of synthesis; inputs copy-pasted without reconciliation |

**Extraction guide enrichment:** Verify the guide's per-section quality rules for cross-input reconciliation were followed.

---

#### D6 — Clarity & Readability (8%)

Can a developer act on the DD without consulting original inputs?

| Score | Criteria |
|---|---|
| 10 | Every section self-contained; no ambiguity; target-language code examples clear |
| 7–9 | Minor ambiguities in 1–2 sections |
| 5–6 | Several sections require consulting inputs to understand |
| 3–4 | Major sections ambiguous or contradictory |
| 1–2 | Document not independently readable |

---

#### D7 — Actionability (10%)

Can a code-generation agent produce working code from the DD alone?

| Score | Criteria |
|---|---|
| 10 | Every type definition, component spec, route, service, and test is implementation-ready |
| 7–9 | Minor gaps; 1–2 sections need clarification |
| 5–6 | Several sections would require follow-up questions |
| 3–4 | Major sections lack enough detail for implementation |
| 1–2 | Document cannot drive code generation |

**Extraction guide enrichment:** The guide states "a developer can create every file without asking a follow-up question" for §2.3 and "mitigation must be actionable" for §1.3. Verify these criteria.

---

#### D8 — Insight & Value Add (5%)

Did the DD surface non-obvious patterns or architectural reasoning?

| Score | Criteria |
|---|---|
| 10 | Migration philosophy well-reasoned; architectural decisions justified; non-obvious risk mitigations; anti-patterns proactively addressed |
| 7–9 | Good reasoning; 1–2 decisions lack justification |
| 5–6 | Mostly mechanical mapping; limited reasoning |
| 3–4 | No architectural insight; pure copy from inputs |
| 1–2 | Misleading or contradictory reasoning |

---

### Step 5 — Apply Gates and Calculate Composite

```
1. Apply fabrication cap to D2 if triggered (3+ fabrications → D2 ≤ 4)
2. Calculate: Composite = (D1×0.20) + (D2×0.20) + (D3×0.15) + (D4×0.10)
                        + (D5×0.12) + (D6×0.08) + (D7×0.10) + (D8×0.05)
3. If D1, D2, or D3 < 5 → GATE_STATUS = FAIL, Composite = min(Composite, 4.0)
4. Determine band: 9–10 Exceptional, 7–8 Strong, 5–6 Adequate, 3–4 Weak, 1–2 Failing
```

### Step 6 — Populate Evaluation Report

Use `templates/Design_Document_Evaluation_Template.md` as the structural skeleton. Fill every placeholder.

**Fixed values:**

| Placeholder | Value |
|---|---|
| `{{OUTPUT_FILE}}` | `Design_Document_<SystemName>` |
| `{{DATE}}` | Today's date YYYY-MM-DD |
| `{{RULES_DIR}}` | `.claude/rules/<role>/` (coding standards rules directory) |
| `{{RULES_PRESENT}}` | `Yes` if rules directory exists and contains files, otherwise `No` |
| `{{READ_FILE}}` | `Reverse_Engineered_Analysis_Document_<SystemName>.md` |
| `{{TDD_FILE}}` | `Technical_Debt_Document_<SystemName>.md` |
| `{{CODE_REPO}}` | Name of the source repo directory |
| `{{DD_TEMPLATE_FILE}}` | `Design_Document_Template.md` |

> **Template placeholders:** The eval report template uses `{{RULES_DIR}}` and `{{RULES_PRESENT}}` for the coding standards rules directory. It also includes `{{FABRICATION_ANTIPATTERN_RESULT}}` for the anti-pattern compliance check and `{{RULES_TECH_COUNT}}` for tech stack category counts from the rules.

**Evidence rules:** Every rationale must name a specific DD section, READ layer, TDD item ID, rules file, or repo file. "Generally well-structured" is not acceptable.

**Strengths:** Bulleted list grouped Exceptional / Notable / Solid.
**Improvement Areas:** Bulleted list grouped Critical / Moderate / Minor.
**Conclusion:** 1–2 sentences on fitness for code generation.

Remove the Placeholder Reference section before saving.

### Step 7 — Write Output

```bash
mkdir -p evaluation_reports
# Write to: evaluation_reports/Design_Document_Evaluation_Report_<SystemName>.md
```

Confirm the resolved output path to the user before writing.

### Step 8 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "evaluation_reports/Design_Document_Evaluation_Report_<SystemName>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the report ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-generate the truncated section and append it.

3. **Score completeness** — Grep the written file for all dimension scores (D1 through D8). Every dimension must have a numeric score. Verify the composite score is present and the critical gate results (D1, D2, D3) are recorded.

4. **Placeholder scan** — Search the written file for any remaining `{{placeholder}}` markers. Each found marker is a completeness failure — go back and fill it with actual data.

5. **Evidence check** — Verify that each scored dimension includes at least one evidence citation. A score without evidence is not valid.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete evaluation as final output.

---

## Deprecated ASD Approach

This evaluator previously required an ASD file as a primary input. That approach is now **deprecated**. The coding standards rules in `.claude/rules/<role>/` are the authoritative technology reference. If an ASD file happens to exist, it may be used as supplementary data but does not replace the rules.

The `arch-standard-doc-eval` skill remains available for evaluating standalone ASD documents.

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| All inputs read once in parallel (Step 1) | No sequential bottleneck |
| Scoring rubrics inlined in SKILL.md | Eval guide file redundant |
| `Glob`/`Grep` for repo spot-check | No full `find` scan |
| Extraction guide enriches D1/D4/D5/D7 | Better scoring precision, same 8 dimensions |
| Eval template as skeleton at write time | ~134 lines freed from context |
| Parallel input reads (DD, READ, TDD, Rules, template, guides) | 6 reads in parallel instead of sequential |
| Rules files are modular — read only relevant files | Smaller context than monolithic ASD document |

## Scoring Principles

1. **Score what is present**, not what was attempted.
2. **Every score requires at least two pieces of specific evidence.**
3. **Do not average across sections** — a single critical failure pulls scores down hard.
4. **10 means zero issues** after thorough checking.
5. **Penalties are cumulative** — apply every applicable penalty.
6. **Auto-caps are hard limits.**
7. **Fabrication is worse than omission** — invented content scored more harshly than missing content.
8. **Verify before trusting** — when the DD cites an input, open that input and check.
9. **Bias toward strictness** — when ambiguous, score lower.
10. **Template contract is absolute** — every unresolved `[placeholder]` is a D3 failure.
