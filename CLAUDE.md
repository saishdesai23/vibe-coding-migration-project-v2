# Vibe Coding Migration Project

## Overview

This project is a **language-agnostic application migration pipeline**. It takes any
source code repository — regardless of language or framework — and produces a fully
generated, tested, and evaluated target application in a different technology stack.

The pipeline requires **three user-provided inputs** for every run:
1. **Source Repository** — path to the source code being migrated (any language)
2. **Framework** — target framework (e.g., `React`, `Django`, `Spring`)
3. **Language** — target language (e.g., `TypeScript`, `Python`, `Java`)

The **source language** is detected automatically by reading the source repo.
The **target language and framework** are provided by the user and determine which
**coding standards rules** (`.claude/rules/<role>/`) are loaded. These pre-authored
rules replace the deprecated ASD (Architecture Standards Document) approach.

The pipeline is automated through 4 agents and 12 skills orchestrated in 3 phases.

---

## Project Structure

```
<ProjectRoot>/
├── CLAUDE.md                          # This file — project-level instructions
├── .claude/
│   ├── agents/
│   │   ├── orchestrator.md            # Launches all 3 agents sequentially
│   │   ├── system-architect.md        # Phase 1: Source → READ, TDD, DD + evals (uses rules)
│   │   ├── frontend-developer.md      # Phase 2: DD → Generated repo + code eval
│   │   ├── tester.md                  # Phase 3: Repo → Tests + test report + eval
│   │   └── handoff/                   # File-based handoff between agent sessions
│   │       ├── HANDOFF_TEMPLATE.md    # Reference format for handoff files
│   │       ├── HANDOFF_PHASE1.md      # (runtime) Written by system-architect
│   │       ├── HANDOFF_PHASE2.md      # (runtime) Written by frontend-developer
│   │       └── HANDOFF_PHASE3.md      # (runtime) Written by tester
│   ├── rules/                         # Pre-authored coding standards (replaces ASD)
│   │   └── frontend/                  # React / TypeScript standards
│   │       ├── coding-standards/      # Language & framework conventions
│   │       ├── styling-guide/         # CSS, tokens, responsive, a11y
│   │       ├── architecture-standards/# Structure, routing, data, security, CI
│   │       └── anti-patterns/         # Patterns to avoid
│   └── skills/                        # 12 skills (6 generators + 6 evaluators)
│       ├── reverse-engg-analysis-doc/       # Reverse-Engineered Analysis Document from source
│       ├── reverse-engg-analysis-doc-eval/
│       ├── technical-debt-doc/              # Technical Debt Document from source
│       ├── technical-debt-doc-eval/
│       ├── arch-standard-doc/               # (deprecated) ASD from reference links
│       ├── arch-standard-doc-eval/          # (deprecated) ASD evaluator
│       ├── design-document/                 # Design Document from READ + TDD + rules
│       ├── design-document-eval/
│       ├── code-generator/                  # Generate code repo from DD + rules
│       ├── code-generator-eval/
│       ├── test-generator/                  # Generate tests using rules
│       └── test-generator-eval/
├── outputs/                           # ALL generated documents (outside source repo)
│   ├── Reverse_Engineered_Analysis_Document_<AppName>.md
│   ├── Technical_Debt_Document_<AppName>.md
│   ├── Design_Document_<AppName>.md
│   └── Test_Report_<AppName>_<Framework>.md
├── evaluation_reports/                # ALL evaluation reports
│   ├── Reverse_Engineered_Analysis_Document_Evaluation_Report_<AppName>.md
│   ├── Technical_Debt_Document_Evaluation_Report_<AppName>.md
│   ├── Design_Document_Evaluation_Report_<AppName>.md
│   ├── Code_Evaluation_Report_<AppName>_<Framework>.md
│   └── Test_Evaluation_Report_<AppName>_<Framework>.md
├── <SourceRepo>/                      # SOURCE REPO (read-only) — any language
│   └── <source code>                  # Could be VB.NET, Java, Python, COBOL, etc.
└── <SourceRepo>_<Framework>/          # GENERATED REPO (output of Phase 2)
    ├── src/                           # Generated source code in target language
    ├── tests/                         # Generated tests (output of Phase 3)
    ├── Design_Document_<AppName>.md   # Copy of DD for reference
    └── <manifest>                     # package.json, pyproject.toml, pom.xml, etc.
```

---

## Pipeline Flow

```
<SourceRepo>/ + <Framework> + <Language>   ← 3 required user inputs
       │
       ▼
Phase 1: system-architect
       │  Reads source code (any language)
       │  Generates READ, TDD from source
       │  Generates DD combining READ + TDD + coding standards rules (.claude/rules/<role>/)
       │  All docs → outputs/, evals → evaluation_reports/
       │  Writes HANDOFF_PHASE1.md
       │
       │ outputs/Design_Document_<AppName>.md
       ▼
Phase 2: frontend-developer
       │  Reads DD from outputs/ + coding standards rules
       │  Creates <AppName>_<Framework>/ repo with full source code
       │  Eval → evaluation_reports/ (checks rules compliance + anti-patterns)
       │  Writes HANDOFF_PHASE2.md
       │
       │ "<AppName>_<Framework>/"
       ▼
Phase 3: tester
       │  Reads generated repo + coding standards rules
       │  Generates tests following rules-defined patterns
       │  Reports → outputs/, evals → evaluation_reports/
       │  Writes HANDOFF_PHASE3.md
       │
       ▼
Pipeline Summary
```

Each agent runs in a **separate claude session** to avoid context window limits.
State passes between sessions via handoff files in `.claude/agents/handoff/`.

---

## Commands

### Full pipeline (all 3 phases)
```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on <SourceRepo>, <Framework>, <Language>"
```

### Individual agents
```bash
# Phase 1 — analyse source repo, generate DD using coding standards rules
claude --system .claude/agents/system-architect.md "Run system-architect agent on <SourceRepo>, <Framework>, <Language>"

# Phase 2 — generate code from DD + coding standards rules
claude --system .claude/agents/frontend-developer.md "Run frontend-developer agent on <AppName>, <Framework>, <Language>"

# Phase 3 — generate tests using coding standards rules
claude --system .claude/agents/tester.md "Run tester agent on <AppName>_<Framework>, <Framework>, <Language>"
```

### Individual skills (triggered in conversation)
```
"generate a READ from the repo"           → reverse-engg-analysis-doc
"evaluate the READ"                        → reverse-engg-analysis-doc-eval
"generate a TDD from the repo"            → technical-debt-doc
"evaluate the TDD"                         → technical-debt-doc-eval
"generate an ASD from the docs"           → arch-standard-doc (deprecated)
"evaluate the ASD"                         → arch-standard-doc-eval (deprecated)
"generate a design document"              → design-document (takes <SourceRepo>, <Framework>, <Language>)
"evaluate the DD"                          → design-document-eval (takes <SourceRepo>, <Framework>, <Language>)
"generate code from the design doc"       → code-generator (takes <SystemName>, <Framework>, <Language>)
"evaluate the generated code"             → code-generator-eval (takes <SystemName>, <Framework>, <Language>)
"generate tests for the repo"             → test-generator (takes <SystemName>, <Framework>, <Language>)
"evaluate the generated tests"            → test-generator-eval (takes <SystemName>, <Framework>, <Language>)
```

---

## Language & Rules Resolution

The pipeline uses three user-provided inputs and auto-detects the rest:

| Input | Source | How |
|---|---|---|
| Source language | Auto-detected | system-architect reads source file extensions, manifests, project files |
| Target language | **User-provided** (`Language` parameter) | Passed to all agents and skills |
| Target framework | **User-provided** (`Framework` parameter) | Passed to all agents and skills |
| Coding standards rules | **Resolved** from Framework + Language | Maps to `.claude/rules/<role>/` (e.g., React + TypeScript → `frontend`) |
| Test framework | Auto-detected | test-generator reads manifest (`package.json` → Vitest, `pyproject.toml` → pytest, etc.) |

### Rules Resolution Table

| Framework | Language | Role | Rules Directory |
|---|---|---|---|
| React | TypeScript | frontend | `.claude/rules/frontend/` |
| Vue | TypeScript | frontend | `.claude/rules/frontend/` |
| Angular | TypeScript | frontend | `.claude/rules/frontend/` |
| Django | Python | backend | `.claude/rules/backend/` |
| Spring | Java | backend | `.claude/rules/backend/` |
| .NET | C# | backend | `.claude/rules/backend/` |
| Next.js | TypeScript | fullstack | `.claude/rules/fullstack/` |

---

## Constraints

- **Source repos are read-only.** Never modify original source code files. All
  generated documents (READ, TDD, DD, reports) are written to the
  `outputs/` directory, and all evaluation reports are written to
  `evaluation_reports/`, not into the source repo.
- **Generated repos are the output.** All generated code goes to a new directory
  named `<AppName>_<Framework>/` at the same level as the source repo.
- **No hard-coded secrets.** All environment configuration uses `.env` files.
  Never commit `.env` — only `.env.example`.
- **Tests must pass.** The test-generator skill requires all tests to pass before
  completing. Failing tests are either fixed or skipped with documented reasons.
- **Discover, don't assume.** Agents must detect languages, frameworks, and file
  paths at runtime. Never hard-code technology choices.

---

## Naming Conventions

| Artifact | Pattern | Location | Example |
|---|---|---|---|
| Source repo | `<AppName>/` | Project root | `MyApp/` |
| Generated repo | `<AppName>_<Framework>/` | Project root | `MyApp_React/` |
| Documents folder | `outputs/` | Project root | `outputs/` |
| Evaluations folder | `evaluation_reports/` | Project root | `evaluation_reports/` |
| Coding standards rules | `.claude/rules/<role>/` | .claude/rules/ | `.claude/rules/frontend/` |
| Reverse-Engineered Analysis Document | `Reverse_Engineered_Analysis_Document_<AppName>.md` | outputs/ | `outputs/Reverse_Engineered_Analysis_Document_MyApp.md` |
| Technical Debt Document | `Technical_Debt_Document_<AppName>.md` | outputs/ | `outputs/Technical_Debt_Document_MyApp.md` |
| Design Document | `Design_Document_<AppName>.md` | outputs/ | `outputs/Design_Document_MyApp.md` |
| Test Report | `Test_Report_<AppName>_<Framework>.md` | outputs/ | `outputs/Test_Report_MyApp_React.md` |
| Test Evaluation Report | `Test_Evaluation_Report_<AppName>_<Framework>.md` | evaluation_reports/ | `evaluation_reports/Test_Evaluation_Report_MyApp_React.md` |
| READ Evaluation | `Reverse_Engineered_Analysis_Document_Evaluation_Report_<AppName>.md` | evaluation_reports/ | `evaluation_reports/Reverse_Engineered_Analysis_Document_Evaluation_Report_MyApp.md` |
| TDD Evaluation | `Technical_Debt_Document_Evaluation_Report_<AppName>.md` | evaluation_reports/ | `evaluation_reports/Technical_Debt_Document_Evaluation_Report_MyApp.md` |
| Design Document Evaluation | `Design_Document_Evaluation_Report_<AppName>.md` | evaluation_reports/ | `evaluation_reports/Design_Document_Evaluation_Report_MyApp.md` |
| Code Generation Evaluation | `Code_Evaluation_Report_<AppName>_<Framework>.md` | evaluation_reports/ | `evaluation_reports/Code_Evaluation_Report_MyApp_React.md` |
| Handoff files | `HANDOFF_PHASE<N>.md` | Handoff dir | `.claude/agents/handoff/HANDOFF_PHASE1.md` |

---

## Coding Standards Rules (Replaces ASD)

Instead of generating an Architecture Standards Document (ASD) at runtime from
documentation URLs, the pipeline now reads **pre-authored coding standards rules**
from `.claude/rules/<role>/`. This provides deterministic, version-controlled
standards that don't depend on external URL fetching.

### Rules Directory Structure

```
.claude/rules/<role>/
├── README.md                      # Overview and usage
├── coding-standards/              # Language & framework conventions
│   ├── typescript.md              # Type system, naming, imports
│   ├── react-components.md        # Component patterns
│   ├── hooks.md                   # Custom hook standards
│   ├── state-management.md        # State management decisions
│   ├── testing.md                 # Test stack, patterns, coverage
│   └── error-handling.md          # Error boundaries, API errors
├── styling-guide/                 # UI styling standards
│   ├── css-methodology.md         # CSS Modules, approach
│   ├── design-tokens.md           # Token definitions
│   ├── responsive-design.md       # Responsive patterns
│   └── accessibility.md           # WCAG compliance
├── architecture-standards/        # Structural standards
│   ├── project-structure.md       # Folder layout, modules
│   ├── routing.md                 # Routing patterns
│   ├── data-fetching.md           # API client, caching
│   ├── security.md                # Auth, XSS, RBAC
│   ├── performance.md             # Bundle budgets, Web Vitals
│   └── ci-cd.md                   # Build, lint, dependencies
└── anti-patterns/                 # Patterns to avoid
    ├── react-anti-patterns.md
    ├── typescript-anti-patterns.md
    └── architecture-anti-patterns.md
```

### Deprecated: Architecture_Documentation.md

The `Architecture_Documentation.md` file in the source repo is **no longer required**.
The `arch-standard-doc` and `arch-standard-doc-eval` skills remain available as a
deprecated fallback but are not invoked by the standard pipeline.

To add rules for a new stack, create a new directory under `.claude/rules/`
(e.g., `.claude/rules/backend/` for Python/Django).

---

## Context Window Management

Each agent runs in an isolated claude session to prevent context overflow:

| Component | Estimated Tokens | Session |
|---|---|---|
| Orchestrator | ~9K | Main session (reads only handoff files) |
| system-architect | ~400K | Session 1 (isolated, released on completion) |
| frontend-developer | ~300K | Session 2 (isolated, released on completion) |
| tester | ~400K | Session 3 (isolated, released on completion) |

The orchestrator never reads source code, design documents, or generated repos.
It reads only the three handoff files (~100 lines each) and runs `ls` commands
to verify paths exist.

---

## Developer Environment Setup

### Prerequisites

- **Claude Code CLI** installed and authenticated
- **Git** for version control
- **Runtime for the target language** — installed before Phase 2 (code generation) and
  Phase 3 (test generation). The specific runtime depends on the target framework
  specified by the user:

| Target | Required Runtime |
|---|---|
| React / Node.js | Node.js 20+, npm |
| Python / Django / FastAPI | Python 3.11+, pip |
| Java / Spring | JDK 17+, Maven |
| Go | Go 1.22+ |
| C# / .NET | .NET 8.0 SDK |
| Rust | Rust 1.75+ (via rustup) |
| Ruby / Rails | Ruby 3.2+, Bundler |

### Setup Steps

1. Clone the project repository
2. Place the source code repository inside the project root as `<AppName>/`
3. Ensure coding standards rules exist for your target stack at `.claude/rules/<role>/`
   (React/TypeScript rules are pre-authored at `.claude/rules/frontend/`)
4. Ensure `outputs/` and `evaluation_reports/` directories exist (created automatically by skills)
5. Run the pipeline with all three required arguments:
   ```bash
   claude --system .claude/agents/orchestrator.md "Run pipeline on <AppName>, <Framework>, <Language>"
   ```

### No `.env` required for the pipeline itself

The pipeline tools do not require environment variables. Generated repos may
produce `.env.example` files — those are for the target application, not the pipeline.

---

## Custom Tools & Scripts

### Execution Guides (`execution_guides/`)

Per-section extraction instructions and per-language implementation patterns
consumed by skills at runtime. Each skill reads **only once** at the start of
execution — do not modify during a pipeline run.

| Guide | Used By |
|---|---|
| `Reverse_Engineered_Analysis_Document_Guide.md` | reverse-engg-analysis-doc |
| `Technical_Debt_Document_Guide.md` | technical-debt-doc |
| `Architecture_Standards_Document_Guide.md` | arch-standard-doc |
| `Design_Document_Guide.md` | design-document |
| `Code_guide.md` | code-generator, code-generator-eval |
| `Test_guide.md` | test-generator |

### Templates (`templates/`)

Structural skeletons for all generated documents and evaluation reports. Skills
copy the template structure and replace placeholders — they never modify the
template files themselves.

### Skill References (`.claude/skills/<skill>/references/`)

On-demand reference material loaded by skills when needed. Keeps SKILL.md files
focused on execution logic. Current reference files:

| Skill | File | Contents |
|---|---|---|
| code-generator | `references/REFERENCE.md` | Language scaffold templates |
| code-generator-eval | `references/FORMS.md` | Per-layer evidence checklist |
| test-generator-eval | `references/REFERENCE.md` | Dimension scoring guide |

### Handoff Files (`.claude/agents/handoff/`)

File-based state transfer between agent sessions. Each agent writes a handoff
file on completion; the next agent reads it. Format defined in `HANDOFF_TEMPLATE.md`.

---

## Project-Specific Warnings & Notes

### Critical Rules

- **NEVER modify the source repo.** All writes go to `outputs/`, `evaluation_reports/`,
  or `<AppName>_<Framework>/`. A write to `<SourceRepo>/` is always a bug.
- **NEVER hard-code technology choices.** The pipeline detects source language from
  file extensions/manifests. Target language and framework are provided by the user
  as invocation arguments and resolve to coding standards rules in `.claude/rules/`.
- **The orchestrator must NEVER read source code, documents, or generated repos.**
  It reads only handoff files and runs `ls` commands. Loading large files into the
  orchestrator session defeats the context isolation architecture.

### Common Failure Modes

| Failure | Cause | Fix |
|---|---|---|
| Agent runs out of context | Skill reads too many files or carries full templates | Use grep-first-read-second; carry template as checklist not full text |
| Stale data between phases | Agent reads old handoff file | Delete `handoff/HANDOFF_PHASE*.md` before re-running |
| Wrong target language | Framework or Language argument incorrect | Verify all 3 args (SourceRepo, Framework, Language) match intended target |
| Rules directory missing | No `.claude/rules/<role>/` for the target stack | Author rules for the stack or use deprecated ASD fallback |
| Permission prompts blocking pipeline | Agent has `permissionMode: default` | Writing agents need `permissionMode: acceptEdits` |
| Generated tests fail on wrong framework | Test guide used wrong language section | Verify manifest detection picks the correct language |
| Evaluation scores suspiciously high | Eval skill not running spot-checks against repo | Verify eval skill reads the actual repo, not just the document |

### Things That Look Wrong But Are Intentional

- **No DD copy in generated repo** — all consumers read from `outputs/`. A copy
  would waste tokens and risk staleness.
- **Eval skills have no `references/` in most cases** — scoring criteria are inline
  in SKILL.md because they are part of the execution logic, not lookup data.
- **`test-generator-eval` references `../test-generator/references/test-catalogue.md`**
  which does not exist yet — it is generated at runtime by the test-generator skill.

---

## Compact Instructions

When context compaction occurs, the following MUST be preserved. Loss of any
item can cause destructive pipeline errors.

### Always Preserve

1. **Source repo is read-only** — never write to `<SourceRepo>/`
2. **Three required inputs** — SourceRepo, Framework, Language always provided by user
3. **All documents go to `outputs/`** — never write documents into source or generated repos
4. **All evaluations go to `evaluation_reports/`**
5. **Handoff files are the only cross-session state** — agents must not share context any other way
6. **Each skill reads its execution guide once** — do not re-read per section
7. **Generated code goes to `<AppName>_<Framework>/`** — never to source repo
8. **No hard-coded secrets** — `.env.example` only, never `.env`
9. **Current phase and step** — which agent is running and what step it is on
10. **System Name and Framework** — the two key arguments derived from user input

### Safe to Drop

- Token budget guideline tables (optimization hints, not correctness rules)
- Detailed scoring rubrics (available in skill references on re-read)
- Post-write verification details (can be re-read from SKILL.md)
- Example invocation strings (can be reconstructed from naming conventions)
