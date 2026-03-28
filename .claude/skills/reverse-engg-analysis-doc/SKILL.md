---
name: reverse-engg-analysis-doc
description: >
  Populate a Reverse-Engineered Analysis Document by reading a code repository and
  filling every section of a Reverse_Engineered_Analysis_Document_Template.md. Use
  this skill whenever the user wants to generate, produce, populate, or fill an
  analysis document or READ from source code — regardless of programming language
  or framework. Trigger on phrases like 'generate a READ', 'fill the analysis doc
  from the repo', 'reverse engineer documentation', 'populate the READ template',
  'create an analysis document from this codebase', or any request that involves
  producing structured documentation by analysing source code. Also trigger when
  the user provides or references both a template file and a code repository together.
---

# Reverse-Engineered Analysis Document Generator

Produce a fully populated Reverse-Engineered Analysis Document by systematically reading a code repository and filling every section of the template. Works for any programming language.

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   └── Reverse_Engineered_Analysis_Document_Template.md   ← input template
├── execution_guides/
│   └── Reverse_Engineered_Analysis_Document_Guide.md      ← extraction reference (read once upfront)
├── outputs/
│   └── Reverse_Engineered_Analysis_Document_<SystemName>.md  ← output written here
└── <SourceRepo>/                                         ← source repo to analyse
```

## Inputs

| Input | Source | Description |
|---|---|---|
| Template | `templates/Reverse_Engineered_Analysis_Document_Template.md` | The template to populate. Use the user's own version if explicitly provided; otherwise use this path. |
| Extraction guide | `execution_guides/Reverse_Engineered_Analysis_Document_Guide.md` | Maps every template section to code patterns and judgement rules. **Read once in Step 1 — do not re-read per section.** |
| Source repository | Provided in the input query | The codebase to analyse. If no path is provided, ask the user for the directory path. |

**System Name** = the source repo directory name (e.g., `MyApp/` → System Name is `MyApp`).

If any input is missing, ask the user before proceeding.

## Output

| Output | Path |
|---|---|
| Populated Reverse-Engineered Analysis Document | `outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md` |

If the calling agent provided an explicit output path (e.g., via OUTPUT_DIR), use that instead.

---

## Step-by-Step Process

### Step 1 — Load References (once)

1. Read `execution_guides/Reverse_Engineered_Analysis_Document_Guide.md` in full. Retain in context for the entire session — do **not** re-read it per section.
2. Read `templates/Reverse_Engineered_Analysis_Document_Template.md`. Build a mental checklist of every section, table, and `[bracket]` placeholder that must be filled.
3. Confirm the source repo path exists. Derive the System Name from the directory name.
4. Note today's date for the `Date of Assessment` field.

### Step 2 — Smart Repository Survey

**Do NOT run a blanket `find . -type f` on the entire repo.** Use a two-pass approach to minimise token consumption:

**Pass 1 — Manifest & structure detection:**
```bash
# Top-level listing (detect language, framework, project structure)
ls -la <repo>/
# Check for manifest files to identify language
ls <repo>/package.json <repo>/pyproject.toml <repo>/pom.xml <repo>/*.csproj <repo>/go.mod <repo>/Cargo.toml <repo>/Gemfile <repo>/*.sln <repo>/build.gradle 2>/dev/null
```

From the manifest, determine:
- Primary language(s)
- Package manager and dependencies
- Project type (monorepo, single project, workspace)

**Pass 2 — Targeted file listing:**
```bash
# List only source directories (exclude build artifacts, dependencies, generated files)
# Adapt the glob based on the language detected in Pass 1
ls -R <repo>/src/ <repo>/lib/ <repo>/app/ <repo>/cmd/ 2>/dev/null
```

Use `Glob` with language-appropriate patterns (e.g., `**/*.py`, `**/*.ts`, `**/*.cs`) rather than listing everything. Skip these directories entirely: `node_modules/`, `vendor/`, `dist/`, `build/`, `__pycache__/`, `.git/`, `.next/`, `bin/`, `obj/`, `target/`.

### Step 3 — Targeted File Reading Strategy

**Do NOT read every file in the repo.** Use grep-first, read-second:

1. **Identify entry points** — grep for `main(`, `if __name__`, `createApp`, `@SpringBootApplication`, `Program.Main`, `func main` based on detected language.
2. **Identify entities/models** — grep for `CREATE TABLE`, `@Entity`, `class.*Model`, `Schema(`, `struct.*db:`, `DbSet<` based on detected ORM/storage pattern.
3. **Identify screens/routes** — grep for route definitions, component exports, form handlers, view classes based on detected UI framework.
4. **Identify business rules** — grep for validation patterns, guard clauses, calculation functions in service/handler files.
5. **Read only matched files** — open only the files that matched the above searches.

**Rules that apply to every section:** extract only what is evidenced in the code; write `[Not found in codebase]` for missing sections; use canonical types (`Integer`, `Text`, `Decimal`, `Boolean`, `DateTime`, `Blob`, `Null`, `Enumeration`) — never source-language type names outside Section 2.4; all pseudocode in `PROCEDURE...BEGIN...END` format; all cross-references in `(→ Lx.Identifier)` notation; no framework names, protocol method names, or library names outside Section 1.4.

### Step 4 — Parallel Extraction (Wave 1 — 3 subagents)

Launch **3 subagents in parallel**. Each receives the repo path and the already-identified file lists from Step 3. After completing each layer, run a mini quality check: no source-language syntax, canonical types only, all cross-references present. Fix immediately before returning.

---

**Subagent A — Structure & Architecture (INVENTORY + Layer 1):**

Extracts:
- Workspace structure, source module tables, config files, summary counts (INVENTORY)
- System overview, entry point, layer separation, dependencies, service connections, recommended architecture, portability flags (L1)

Inline extraction rules:
- Row 1 of workspace table = the workspace/solution file itself
- Classify each source file: Screen/Form/View, Controller/Presenter, Service/Manager, Repository/DAO, Model/Entity, Utility/Helper, Constants/Config, Entry Point
- For dependencies: check manifest for versions, flag `[PORTABILITY: RISK]` for OS-specific or cloud-locked packages
- For connections: grep for `sqlite`, `postgresql`, `mysql`, `mongodb`, `http://`, `https://`, hardcoded paths (`C:\`, `/home/`, `/var/`)
- Recommended target layer pattern is analytical — based on what 1.3 reveals, not extracted from code

---

**Subagent B — Data & Business Logic (Layer 2 + Layer 3):**

Extracts:
- Persistent storage overview, entity catalogue, relationships, canonical type mapping, data quality risks (L2)
- Business rule catalogue, state transitions, invariants, domain constants (L3)

Inline extraction rules:
- Find entities via: `CREATE TABLE`, ORM model classes, schema files, structs with storage tags
- For each entity: every field → canonical type, constraints, invariants, migration notes
- Flag `[RISK: HIGH]` for float/money, `[RISK: MEDIUM]` for DateTime without timezone
- Find rules via: `if`/`switch` guards before save/submit, calculation functions, status transition checks
- Rule categories: Validation, Calculation, Workflow, Access Control, Invariant
- All pseudocode in `PROCEDURE...BEGIN...END` format, no source-language syntax
- All types use canonical vocabulary only: Integer, Text, Decimal, Boolean, DateTime, Blob, Null, Enumeration

---

**Subagent C — Interactions & Operations (Layer 4 + Layer 5):**

Extracts:
- Screen inventory, screen specifications, navigation graph (L4)
- Operations summary, operation records (L5)

Inline extraction rules:
- **Do not read every screen file.** Grep for route definitions, component/form exports, event handler patterns. Read only matched files.
- Assign SCR-01, SCR-02... in user journey order (start screen first)
- For each screen: data displayed (field bindings), user actions (buttons, form submits), guard conditions, success/failure paths
- For navigation: grep for `navigate(`, `router.push(`, `pushScreen(`, `window.location`, `startActivity(`, redirect patterns
- Operations = any discrete read/write to storage or external service
- Type: COMMAND (changes state) or QUERY (reads only)
- Each operation record: inputs, outputs, preconditions, postconditions, error states, pseudocode
- Replace ORM calls with generic `[Repository].create(...)`, `[Repository].findById(...)` etc.

---

### Step 5 — Reconciliation

Merge all Wave 1 outputs. Verify cross-references are consistent:
- Entity names in L2 match references in L3 rules
- Operation IDs in L5 match screen references in L4
- Rule IDs in L3 match references in L4 action pseudocode
- Fix any mismatches before proceeding.

### Step 6 — Dependent Extraction (Wave 2 — sequential, in parent)

These layers cross-reference Wave 1 outputs. Extract them sequentially in the parent context.

**Layer 6 — Security & Access Control:**

Extract using these targeted searches (do not re-read all files):
- Grep for `role`, `permission`, `isAdmin`, `hasPermission`, `@Authorize`, `@RolesAllowed`, `AccessLevel`
- Grep for login/auth handlers: `login`, `authenticate`, `signIn`, `password`, `bcrypt`, `hash`
- Grep for session: `session`, `token`, `cookie`, `JWT`, `bearer`
- Build access control matrix: every L5 operation as a row, every role as a column
- If no roles exist → document single implied role, flag `[RISK: CRITICAL]` for missing access control
- Security risk scan — grep for:
  - String concatenation into queries → `[RISK: CRITICAL]`
  - `password =`, `secret =`, `api_key =` with literal values → `[RISK: CRITICAL]`
  - Hardcoded paths → `[RISK: HIGH]`
  - Missing input validation → `[RISK: HIGH]`
- Write 3 pseudocode blocks: Authenticate, ValidateSession, Authorise

**Layer 7 — Test Specification:**

Derive directly from previous layers (minimal additional file reading needed):
- Each L3 RULE → at least one success test + one failure test per error path
- Group by domain area, use `UT-[XX]-nn` format
- E2E journeys from L4 navigation graph (cross at least 2 screens, at least 1 COMMAND)
- Integration test map: ASCII tree grouping L5 operations by domain, listing error codes
- Edge cases: boundary values, empty state, concurrent modification, large data, timezone issues

### Step 7 — Document Assembly

**Use the template as a structural skeleton.** Write the final document by:
1. Copy the template structure from `templates/Reverse_Engineered_Analysis_Document_Template.md`
2. Replace every `[bracket]` placeholder with extracted content
3. Replace `[System Name]` with the derived System Name throughout
4. Fill Document Metadata:

| Field | Value |
|---|---|
| Template version | Copy from template |
| Produced by | `Claude (reverse-engg-analysis-doc skill)` |
| Reviewed by | `[Pending human review]` |
| Sign-off date | `[Pending]` |
| Risk register reviewed by | `[Pending]` |
| Risk register sign-off date | `[Pending]` |

### Step 8 — Quality Gate Pass

Before writing, verify every item in the template's QUALITY GATES CHECKLIST:

- [ ] No source-language syntax in any business rule description
- [ ] All data types use canonical vocabulary (Integer, Text, Decimal, Boolean, DateTime, Blob, Null, Enumeration)
- [ ] L2 uses ENTITY: format with Attributes, Invariants, Relationships, Migration Notes
- [ ] L3 uses RULE-n format with Category, Trigger, Source, PROCEDURE pseudocode
- [ ] L4 uses SCREEN: SCR-nn format with Entry/Exit Conditions, ACTION pseudocode
- [ ] L5 uses OPERATION: OP-nn format with Input/Output tables, Pseudocode, Error States
- [ ] L6 includes PROCEDURE pseudocode for authentication, session validation, authorisation
- [ ] No target-technology references (no protocol methods, serialisation formats, named frameworks)
- [ ] All injection risks flagged `[RISK: CRITICAL]` in L6.4
- [ ] All hardcoded credentials and paths flagged in L6.4 and L1.7
- [ ] Every source screen module has a SCREEN: block
- [ ] All cross-references use `(→ Lx.Identifier)` notation
- [ ] No remaining `[bracket]` placeholders — replaced or marked `[Not found in codebase]`

Fix any failures before writing.

### Step 9 — Write Output

```bash
mkdir -p outputs
# Write to: outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md
```

Confirm the resolved output path to the user before writing.

### Step 10 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "outputs/Reverse_Engineered_Analysis_Document_<SystemName>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the document ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-extract the truncated section and append it.

3. **Section completeness** — Grep the written file for all expected top-level headings from the template (INVENTORY, L1 through L7). Every section must be present. Report any missing sections.

4. **Placeholder scan** — Search the written file for any remaining `[placeholder]`, `[TODO]`, `[TBD]`, `{{placeholder}}`, or `<placeholder>` markers. Each found marker is a completeness failure — go back and fill it with extracted content.

5. **Minimum length check** — Verify the file is at least 200 lines. A shorter document likely indicates incomplete extraction.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete document as final output.

## Output Quality Standard

**A developer with no prior knowledge of the source language or codebase must be able to fully reimplement the system from the document alone.** If any layer falls short, extract further before writing.

## Token Budget Guidelines

These practices keep the session within context limits:

| Practice | Saves |
|---|---|
| Read extraction guide once (Step 1), not per-section | ~9 file reads eliminated |
| Two-pass repo survey instead of full `find` | 50-90% fewer tokens on file listing |
| Grep-first, read-second for all file access | Only read files that matter |
| 3 merged subagents instead of 6 | Reduced agent spawn overhead |
| Template used as skeleton at write time, not carried in full context | ~580 lines freed from working context |

## Language Quick-Reference

If the extraction guide does not cover a specific language, apply this general pattern:

| What to Find | Where to Look |
|---|---|
| Workspace / manifest | Top-level config file with dependency list |
| Entry point | File named `main`, `app`, `index`, `server`, or `program` |
| Entities / data models | Classes/structs serialised to storage; schema definition files |
| Business rules | Validation functions, service methods, guard clauses in handlers |
| Screens / UI | Files rendering views, handling user events, or defining routes |
| Operations | Repository or DAO methods; any function that reads/writes persistent state |
| Config | Files with environment keys, connection strings, feature flags |
| Tests | Files in `tests/`, `spec/`, `__tests__/` or matching `*_test.*`, `*.spec.*` |
