---
name: code-generator
description: >
  Generate a fully working code repository from a Design Document. Invoked as:
  /code-generator <System Name>, <Framework>
  Reads outputs/Design_Document_<System Name>.md and execution_guides/Code_guide.md.
  Produces a repo named <System Name>_<Framework>.
---

# Code Generator

Generate a complete, working code repository from a Design Document.

**Invocation format:** `/code-generator <System Name>, <Framework>`

Example: `/code-generator Accounting-Basic, React`

---

## Inputs

| Input | Source | Description |
|---|---|---|
| System Name | User argument (1st) | Name of the system, e.g. `Accounting-Basic` |
| Framework | User argument (2nd) | Target framework, e.g. `React`, `FastAPI`, `Spring` |
| Design Document | `outputs/Design_Document_<System Name>.md` | The DD file to implement |
| Code Guide | `execution_guides/Code_guide.md` | Per-language implementation patterns |

Parse the two arguments from the user's invocation string by splitting on comma.
Trim whitespace from both values.

If `outputs/Design_Document_<System Name>.md` does not exist, stop and tell the
user the expected path. Do not search for alternatives.

---

## Reference Files

Read **only the section matching the target language** from each reference file.
Do NOT read the entire file — skip to the relevant language heading and stop at
the next language heading.

| File | What to extract |
|---|---|
| `references/language-scaffolds.md` | The scaffold block for the target language only |
| `execution_guides/Code_guide.md` | The layer patterns for the target language only |

**How to route:** After Step 2 determines the target language, read each reference
file starting from the heading that matches that language (e.g. `## Python`,
`### TypeScript / Node`) and stop reading at the next `##` / `###` heading of
a different language. This avoids loading ~5K tokens of irrelevant language patterns.

---

## Step-by-Step Process

### Step 1 — Resolve Paths and Create Output Directory

1. Derive all paths from the two user arguments:
   ```
   SYSTEM_NAME  = <first argument>            # e.g. Accounting-Basic
   FRAMEWORK    = <second argument>            # e.g. React
   DD_PATH      = outputs/Design_Document_<SYSTEM_NAME>.md
   MAIN_DIR     = <project root>               # directory containing outputs/
   OUTPUT_REPO  = <SYSTEM_NAME>_<FRAMEWORK>    # e.g. Accounting-Basic_React
   OUTPUT_DIR   = <MAIN_DIR>/<OUTPUT_REPO>
   ```

2. Verify the DD exists:
   ```bash
   ls "$DD_PATH"
   ```
   If missing, stop and report the expected path.

3. Create the output directory and copy the DD into it:
   ```bash
   mkdir -p "$OUTPUT_DIR"
   cp "$DD_PATH" "$OUTPUT_DIR/Design_Document_${SYSTEM_NAME}.md"
   ```

---

### Step 2 — Parse the Design Document

Read the DD and extract:

| Field | Where to find it |
|---|---|
| **System name** | Document title or metadata header |
| **Target language** | Section 1 (System Overview) -> "Implementation Language" or "Technology Stack". If absent, infer from the Framework argument. |
| **Architecture style** | Section 1 -> "Recommended Architecture" |
| **Entities / data models** | Section 2 (Persistent Storage) |
| **Business rules** | Section 3 (Business Logic) |
| **Screens / API endpoints** | Section 4 (UI) or Section 5 (Operations) |
| **Auth & roles** | Section 6 (Security) |
| **Test cases** | Section 7 (Testing) |

**Language resolution priority:**
1. Explicit "Implementation Language" field in the DD
2. Inferred from the Framework argument (e.g. React -> TypeScript, FastAPI -> Python, Spring -> Java)
3. Ask the user

Once the target language is known, read ONLY the matching language section from
`references/language-scaffolds.md` and `execution_guides/Code_guide.md`.

---

### Step 3 — Scaffold the Output Repository

1. Apply the canonical scaffold for the detected language from `references/language-scaffolds.md`:
   - Standard folder layout (`src/`, `tests/`, `config/`, etc.)
   - Package manifest (`package.json`, `pyproject.toml`, `pom.xml`, `go.mod`, etc.)
   - `.gitignore` appropriate to the language
   - `README.md` with project name, purpose (from DD summary), and setup instructions
   - `.env.example` with placeholder keys

2. **Do NOT git init or commit yet.** All git operations happen once at the end (Step 6).

---

### Step 4 — Implement Layer by Layer

Work through the DD in layer order. Consult the **target-language section** of
`execution_guides/Code_guide.md` for per-language code patterns.

**Batch file creation:** For each layer, create all files for that layer before
moving to the next. Use parallel tool calls where files are independent.

#### Layer 2 — Data Models
- One file per entity in the appropriate model/entity folder.
- Use the canonical type mapping from the DD per language.
- Add schema migration files if the language ecosystem uses them.

#### Layer 3 — Business Logic
- Implement each business rule as a function/method in a `services/` or `domain/` module.
- Preserve rule identifiers from the DD as code comments (`// RULE-01: ...`).
- Implement state-machine transitions where described.

#### Layer 4 — API / UI Layer
- REST APIs: one router/controller file per resource group.
- CLI: one command file per described command.
- UI: one component/view file per screen described in the DD.
- Map every DD operation (`OP-xx`) to a concrete handler function.

#### Layer 5 — Persistence / Repository Layer
- One repository/DAO class per entity.
- Implement every operation listed in Layer 5 of the DD.
- Use a stub/in-memory implementation if no specific DB is named.

#### Layer 6 — Auth & Security
- Implement role-based guards as described in the DD's access-control matrix.
- Add middleware / decorators for auth flows described in the pseudocode.
- Redact or stub sensitive values — never hard-code secrets.

#### Layer 7 — Tests (Deferred to Phase 3)
- **Do not implement test cases.** The tester agent (Phase 3) handles this.
- Create the language-standard test folder (`tests/`, `spec/`, `src/test/`, etc.).
- Add a single placeholder README in the test folder:
  ```
  # Tests
  Tests for this repository are generated by the tester agent (Phase 3).
  Run the test-generator skill to populate this directory.
  ```

---

### Step 5 — Final Wiring and Verification

1. Wire all layers together at the entry point (`main.*`, `app.*`, `index.*`).
2. Run the syntax / compile check for the target language ONLY:

   | Language | Command |
   |---|---|
   | Python | `python -m py_compile $(find src -name "*.py")` |
   | TypeScript | `npx tsc --noEmit` |
   | Go | `go build ./...` |
   | Java | `mvn compile -q` |
   | C# | `dotnet build --no-restore` |
   | Rust | `cargo check` |

3. **Do not run tests.** Test generation is handled by Phase 3.
4. If the compile check fails, fix errors. **Retry up to 3 times.**
   After 3 failed cycles, mark failing files with
   `TODO(DD): compilation error — <error message>` and proceed to Step 6.

---

### Step 6 — Git Init, Commit, and Summarise

1. Single commit containing all generated code:
   ```bash
   cd "$OUTPUT_DIR"
   git init
   git add -A
   git commit -m "feat: generate <SYSTEM_NAME>_<FRAMEWORK> from Design Document"
   ```

2. Print a summary table:

   | Layer | Files created | Status |
   |---|---|---|
   | Scaffold | manifest, .gitignore, README | done |
   | Data Models | ... | done / partial |
   | Business Logic | ... | done / partial |
   | API/UI | ... | done / partial |
   | Persistence | ... | done / partial |
   | Auth/Security | ... | done / partial |
   | Tests | test folder + placeholder | deferred to Phase 3 |

   Flag any DD sections that were absent or ambiguous and explain what was
   stubbed and why. List any remaining compilation errors.

### Step 7 — Post-Commit Verification

After committing the generated code, perform the following verification checks:

1. **Repo existence check** — Confirm the output directory exists and contains source files:
   ```bash
   ls "$OUTPUT_DIR/src/" | head -20
   ```

2. **Truncation detection** — For each generated source file, read the last 5 lines. Verify no file ends mid-function, mid-class, or with an unclosed brace/bracket. If any file is truncated, re-generate the incomplete portion and amend.

3. **File completeness** — Compare the list of files created against the DD's component catalogue and feature module breakdown. Every DD component must map to at least one generated file. Report any DD components with no corresponding source file.

4. **TODO/stub scan** — Search all generated files for `TODO(DD):`, `// TODO`, `/* TODO */`, or `FIXME` markers. List them in the summary. More than 5 stubs indicates incomplete generation — revisit the DD sections and fill in the gaps.

5. **Syntax/compile re-check** — Run the language-appropriate syntax check one final time on the full repo to catch any issues introduced during fix-up:
   ```bash
   # Language-dependent: npm run build, python -m py_compile, go build, etc.
   ```

**Gate:** If truncation is detected in any file, or if any DD component has no corresponding source file, fix the issue before presenting results. Do not present a repo with truncated files as final output.

---

## Quality Bar

The generated repo must satisfy:

- Compiles / passes syntax check with zero errors
- All entity names match the DD exactly
- Every `OP-xx` from the DD has a corresponding function
- Every business rule has a corresponding `RULE-xx` comment
- README explains how to run the project from scratch
- No hard-coded secrets or credentials
- DD file is present in the repo root

---

## Edge Cases

| Situation | Action |
|---|---|
| DD has no language specified | Infer from Framework argument; if still ambiguous, ask user |
| Multiple source languages in DD | Use the primary runtime; note others in README |
| Output directory already exists | Warn user; ask to overwrite or pick a new name |
| DD section is missing or empty | Stub the layer with `TODO(DD):` comments; flag in summary |
| Compilation fails after 3 retries | Mark with `TODO(DD): compilation error` and proceed |
