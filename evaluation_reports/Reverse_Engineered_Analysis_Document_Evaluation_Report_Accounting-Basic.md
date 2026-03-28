# Accounting-Basic — Reverse-Engineered Analysis Document Evaluation Report
**Task:** Reverse-Engineered Analysis Document Generation
**Definition:** Produce a language-agnostic Reverse-Engineered Analysis Document from a code repository, populating all seven layers so that a developer with no knowledge of the source language can fully reimplement the system from the document alone.
**Date:** 2026-03-27

---

## Inputs

| Input | File | Present |
|-------|------|---------|
| Markdown document | not provided | not provided |
| Code repository | Accounting-Basic | ✅ Yes |
| Output under evaluation | Reverse_Engineered_Analysis_Document_Accounting-Basic.md | ✅ Required |

---

## Dimension Scores

| Dimension | Score | Weight | Weighted | Rationale |
|-----------|:-----:|:------:|:--------:|-----------|
| D1 Input Coverage | 8 | 20% | 1.60 | All 6 entities, 14 screens, 14 operations, and 10 business rules captured. Minor gaps: Message.Designer.vb and Application.Designer.HighDpi.vb (POS) omitted from INVENTORY. Coverage exceeds 95% across all categories. |
| D2 Translation Accuracy | 8 | 20% | 1.60 | 10 spot-checks performed; 9 correct (90% accuracy). Entity schemas match Initiate.vb CREATE TABLE statements. RULE-1 SLite_ prefix, RULE-2 item ID generation, startup sequence, and delete confirmation logic all verified against source. Minor: Supplier.Company_Id declared as INT in schema but documented as Text (runtime behaviour is correct but declared type omitted). |
| D3 Template Adherence | 9 | 15% | 1.35 | All template sections present and correctly ordered. ENTITY:, RULE-n:, SCREEN: SCR-nn, OPERATION: OP-nn block formats all correct. PROCEDURE...BEGIN...END pseudocode throughout. Quality Gates Checklist and Document Metadata populated. Zero unfilled [bracket] placeholders. Appendix A included. |
| D4 Source Traceability | 9 | 12% | 1.08 | All 10 RULE blocks cite Source: with module and handler name. All 14 SCREEN blocks cite Source Module:. All 14 OPERATION blocks cite Invoked from: with (→ L4.SCR-nn) references. Cross-layer (→ Lx.Identifier) notation used consistently. Stubs explicitly marked "[Not implemented in codebase]". |
| D5 Synthesis Quality | 8 | 12% | 0.96 | L4 ACTIONs correctly reference L3 RULEs (e.g., SCR-08 Save → RULE-9, RULE-10). L5 OPs correctly reference L2 entities. L6 access matrix covers all 14 operations. L7 test catalogue covers all rules and error codes. Navigation graph consistent with screen specs. Minor: No explicit cross-layer conflict surfacing section, though conflicts are noted inline. |
| D6 Clarity & Readability | 9 | 10% | 0.90 | Pseudocode free of VB.NET syntax (no Dim, Sub, End Sub, Handles keywords). Canonical types used throughout body; VB.NET types confined to Section 2.4 mapping table. Plain English descriptions throughout. No contradictions found between sections. Document is fully comprehensible without access to source code. |
| D7 Insight & Value Add | 8 | 7% | 0.56 | 15 security risks identified with specific file/method locations (SEC-1 through SEC-15). 12 data quality risks with specific entity.attribute references (DQ-1 through DQ-12). 6 portability flags with actionable remediation. 12 edge cases derived from real code boundary conditions. Specificity ratio ~95%. Minor: L1.6 recommended architecture is competent but generic. |
| D8 Actionability | 7 | 4% | 0.28 | L2 entities implementable from document alone. L5 operations have complete I/O specs and pseudocode. Error codes defined with conditions and recovery paths. L7 tests specific enough to implement. Minor gap: Update screens (SCR-09, SCR-12) lack save/update actions because source code contains no UPDATE SQL implementation — correctly noted but a developer would need clarification on whether update is in scope. |
| **Composite** | | **100%** | **8.33** | |

---

## Critical Dimension Gate

| Check | Result |
|-------|--------|
| D1 ≥ 5 | ✅ PASS |
| D2 ≥ 5 | ✅ PASS |
| D3 ≥ 5 | ✅ PASS |
| **Gate Status** | **PASS** |



---

## Composite Score

**8.33 / 10 — Strong**

```
(8 × 0.20) + (8 × 0.20) + (9 × 0.15) + (9 × 0.12)
+ (8 × 0.12) + (9 × 0.10) + (8 × 0.07) + (7 × 0.04)
= 8.33
```

| Band | Range |
|------|-------|
| Exceptional | 9–10 |
| Strong | 7–8 |
| Adequate | 5–6 |
| Weak | 3–4 |
| Failing | 1–2 |

---

## Strengths

**Notable**
- **Comprehensive entity extraction**: All 6 database tables documented with accurate attribute types, constraints, invariants, and detailed migration notes. The type mismatch between declared INT and actual text values for Item_Id and Company_Id was correctly identified and flagged.
- **Thorough security analysis**: 15 specific security risks enumerated with exact file paths and method names. Every SQL injection vector (9 distinct locations) identified. Plaintext password storage, missing authentication, and missing authorisation all flagged at CRITICAL severity.
- **Complete operation catalogue**: 14 operations covering every data access pattern in the codebase, each with typed inputs/outputs, preconditions, postconditions, error states with recovery paths, and pseudocode. Operations correctly categorised as COMMAND or QUERY.
- **Rich data quality risk register**: 12 specific risks with entity.attribute precision, severity ratings, and concrete remediation steps (e.g., "Store as integer minor units or DECIMAL(15,2)").

**Solid**
- **Full screen inventory with navigation graph**: All 14 screens documented including stubs. Navigation graph accurately maps the full application flow. Stub screens explicitly marked as not implemented.
- **Cross-layer referencing**: Consistent use of (→ Lx.Identifier) notation throughout. Rules reference entities and operations; screens reference rules and operations; operations reference entities and rules. The document reads as an integrated system description.
- **Edge case register**: 12 edge cases derived from actual code analysis (duplicate key collisions, orphaned records, empty dropdown states, concurrent access, type coercion failures).
- **Language-agnostic pseudocode**: Zero VB.NET syntax in pseudocode blocks. PROCEDURE...BEGIN...END format used consistently. A developer unfamiliar with VB.NET can understand every procedure.

---

## Improvement Areas

**Minor**
- **Two source files missing from INVENTORY**: `Message.Designer.vb` (Accounting Basic project) and `Application.Designer.HighDpi.vb` (POS project) are absent from the module tables. Summary counts remain correct at the category level but the file-level inventory is incomplete.
- **Supplier.Company_Id declared type not noted**: The Initiate.vb schema declares `Company_Id` as INT for the Supplier table, but the READ documents it as Text. While the runtime behaviour is correct (SQLite stores text values in INT columns), the declared-vs-actual type mismatch should be called out explicitly as it is for Inventory.Item_Id.
- **Update screens lack save actions**: SCR-09 (Update Inventory) and SCR-12 (Update Supplier) document search and selection but not the actual update persistence. This accurately reflects the source code (no UPDATE SQL exists), but an explicit "[Not implemented — no UPDATE SQL found in source]" note would improve clarity for the developer.
- **SQL injection in supplier detail lookup not separately enumerated in L6.4**: SEC-9 correctly identifies the vulnerability in `Add_Inventory.vb` combo selection handler, but the finding description could be more specific about the SELECT WHERE clause construction pattern.
- **L1.6 recommended architecture is generic**: The four-layer recommendation (Presentation, Application, Domain, Infrastructure) is correct but adds minimal insight beyond restating standard practice. A more specific mapping of which business rules cluster into which domain services would increase value.

---

## Conclusion

> **Score:** 8.33 / 10 | **Band:** Strong | **Gate:** PASS
>
> **Assessment:** The READ provides a comprehensive, accurate, and well-structured analysis of the Accounting-Basic repository. All seven layers are populated with specific evidence drawn from the source code, cross-references are consistent, and the document is fully usable by a developer who has never seen VB.NET.
>
> **Top Issue:** Two minor source files omitted from the INVENTORY and the Supplier.Company_Id declared-vs-actual type mismatch is not explicitly flagged as it is for Inventory.Item_Id.
>
> **Recommendation:** Ready after minor fixes

---

## Appendix — Dimension Definitions

### D1 — Input Coverage (20%) — Critical

Did the AI extract all relevant information from every input provided? For a code repository, all modules, entities, screens, operations, and rules must be represented. Coverage is measured as `(items in output) / (items in ground truth) × 100%` per category. Nothing important should be omitted or overlooked. Auto-fails the gate if below 5.

**10** = 100% coverage across all categories. **1** = below 20% coverage.

---

### D2 — Translation Accuracy (20%) — Critical

Are the facts, entities, relationships, and logic in the output a correct and faithful representation of the source code? Minimum 10 spot-checks required, distributed across layers. Errors of interpretation, misnamed entities, wrong values, inverted logic, or fabricated claims all reduce this score. Error rate = `(incorrect checks) / (total checks) × 100%`. Auto-fails the gate if below 5.

**10** = 0% error rate across all spot-checks. **1** = majority of claims contradict the source.

---

### D3 — Template Adherence (15%) — Critical

Is every section and field of the output template correctly and fully populated? No placeholder text should remain, no required sections should be skipped, all block formats must be correct, and the structure must not deviate from the template. Auto-fails the gate if below 5.

**10** = every section populated, zero unfilled placeholders, all formats correct. **1** = template structure broken.

---

### D4 — Source Traceability (12%)

Can every claim, value, or decision in the output be traced to a specific file in the code repository? RULE blocks must cite `Source:`, SCREEN blocks must cite `Source Module:`, OPERATION blocks must cite `Invoked from:`. Cross-layer references must use `(→ Lx.Identifier)` notation consistently. Gaps must be explicitly flagged, not silently omitted.

**10** = 100% traceability with all cross-references present and correct. **1** = no traceability evident.

---

### D5 — Synthesis Quality (12%)

Are the seven layers internally coherent and correctly cross-connected? L3→L4, L4→L5, L5→L2, L5→L6, and L3→L7 connections must be present and correct. Conflicts between layers must be surfaced explicitly rather than silently resolved. Wrong cross-references (pointing to non-existent identifiers) are penalised.

**10** = all cross-layer references correct, no conflicts, layers tell a consistent story. **1** = layers contradict each other.

---

### D6 — Clarity & Readability (10%)

Can the intended audience use this document without consulting the source code? Pseudocode must be free of source-language keywords, ORM calls, and framework syntax. Types outside Section 2.4 must use canonical vocabulary. Descriptions must be in plain English. No contradictions between sections.

**10** = zero source-language syntax, zero raw types, plain English throughout. **1** = incomprehensible without the original codebase.

---

### D7 — Insight & Value Add (7%)

Does the output surface non-obvious patterns, risks, or relationships that go beyond mechanical extraction? Security risks must name specific files/methods. Portability flags must be actionable. Edge cases must derive from actual code boundaries. Measured as specificity ratio = `(specific entries) / (total entries) × 100%`.

**10** = 90%+ specificity, insightful findings throughout. **1** = boilerplate only, no insight.

---

### D8 — Actionability (4%)

Can a developer immediately build from this document without asking a single question? Layer 2 entities, Layer 5 operations, and Layer 7 tests must each be self-contained and implementable from the document alone. Ambiguous sections that require clarification are penalised.

**10** = zero clarifications needed, fully self-contained. **1** = not usable as an implementation contract.
