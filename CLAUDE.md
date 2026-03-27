# Vibe Coding Migration Project

## Overview

This project is a **language-agnostic application migration pipeline**. It takes any
source code repository — regardless of language or framework — and produces a fully
generated, tested, and evaluated target application in a different technology stack.

The source language, target language, and target framework are **not predetermined**.
They are discovered and decided at runtime by the pipeline:
- The **source language** is detected by the system-architect agent when it reads the repository.
- The **target language and framework** are determined by the ASD, which is generated
  from reference documentation links provided by the user in `Architecture_Documentation.md`.
- The **framework suffix** for the generated repo is derived from the target framework at
  code-generation time.

The pipeline is automated through 4 agents and 12 skills orchestrated in 3 phases.

---

## Project Structure

```
<ProjectRoot>/
├── CLAUDE.md                          # This file — project-level instructions
├── .claude/
│   ├── agents/
│   │   ├── orchestrator.md            # Launches all 3 agents sequentially
│   │   ├── system-architect.md        # Phase 1: Source → READ, TDD, ASD, DD + evals
│   │   ├── frontend-developer.md      # Phase 2: DD → Generated repo + code eval
│   │   ├── tester.md                  # Phase 3: Repo → Tests + test report + eval
│   │   └── handoff/                   # File-based handoff between agent sessions
│   │       ├── HANDOFF_TEMPLATE.md    # Reference format for handoff files
│   │       ├── HANDOFF_PHASE1.md      # (runtime) Written by system-architect
│   │       ├── HANDOFF_PHASE2.md      # (runtime) Written by frontend-developer
│   │       └── HANDOFF_PHASE3.md      # (runtime) Written by tester
│   └── skills/                        # 12 skills (6 generators + 6 evaluators)
│       ├── reverse-engg-analysis-doc/       # Reverse-Engineered Analysis Document from source
│       ├── reverse-engg-analysis-doc-eval/
│       ├── technical-debt-doc/              # Technical Debt Document from source
│       ├── technical-debt-doc-eval/
│       ├── arch-standard-doc/               # Architecture Standards Document from reference links
│       ├── arch-standard-doc-eval/
│       ├── design-document/                 # Design Document from READ + TDD + ASD
│       ├── design-document-eval/
│       ├── code-generator/                  # Generate code repo from DD
│       ├── code-generator-eval/
│       ├── test-generator/                  # Generate tests for generated repo
│       └── test-generator-eval/
├── outputs/                           # ALL generated documents (outside source repo)
│   ├── Reverse_Engineered_Analysis_Document_<AppName>.md
│   ├── Technical_Debt_Document_<AppName>.md
│   ├── Architecture_Standards_Document_<Framework>.md
│   ├── Design_Document_<AppName>.md
│   └── Test_Report_<AppName>_<Framework>.md
├── evaluation_reports/                # ALL evaluation reports
│   ├── Reverse_Engineered_Analysis_Document_Evaluation_Report_<AppName>.md
│   ├── Technical_Debt_Document_Evaluation_Report_<AppName>.md
│   ├── Architecture_Standards_Document_Evaluation_Report_<Framework>.md
│   ├── Design_Document_Evaluation_Report_<AppName>.md
│   ├── Code_Evaluation_Report_<AppName>_<Framework>.md
│   └── Test_Evaluation_Report_<AppName>_<Framework>.md
├── <SourceRepo>/                      # SOURCE REPO (read-only) — any language
│   ├── <source code>                  # Could be VB.NET, Java, Python, COBOL, etc.
│   └── Architecture_Documentation.md # User-provided target framework doc URLs
└── <SourceRepo>_<Framework>/          # GENERATED REPO (output of Phase 2)
    ├── src/                           # Generated source code in target language
    ├── tests/                         # Generated tests (output of Phase 3)
    ├── Design_Document_<AppName>.md   # Copy of DD for reference
    └── <manifest>                     # package.json, pyproject.toml, pom.xml, etc.
```

---

## Pipeline Flow

```
<SourceRepo>/
       │
       ▼
Phase 1: system-architect
       │  Reads source code (any language)
       │  Generates READ, TDD from source
       │  Generates ASD from Architecture_Documentation.md (determines target language)
       │  Generates DD combining READ + TDD + ASD
       │  All docs → outputs/, evals → evaluation_reports/
       │  Writes HANDOFF_PHASE1.md
       │
       │ outputs/Design_Document_<AppName>.md
       ▼
Phase 2: frontend-developer
       │  Reads DD from outputs/
       │  code-generator detects target language from DD
       │  Creates <AppName>_<Framework>/ repo with full source code
       │  Eval → evaluation_reports/
       │  Writes HANDOFF_PHASE2.md
       │
       │ "<AppName>_<Framework>/"
       ▼
Phase 3: tester
       │  Reads generated repo (detects test framework from manifest)
       │  Generates tests appropriate to the target language
       │  Reports → outputs/, evals → evaluation_reports/
       │  Writes HANDOFF_PHASE3.md
       │
       ▼
Pipeline Summary
```

Each agent runs in a **separate claude session** to avoid context window limits.
State passes between sessions via handoff files in `.claude/agents/handoff/`.

---

## How to Run

### Full pipeline (all 3 phases)
```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on <SourceRepo>"
```

### Individual agents
```bash
# Phase 1 — analyse any source repo
claude --system .claude/agents/system-architect.md "Run system-architect agent on <SourceRepo>"

# Phase 2 — generate code from an existing DD
claude --system .claude/agents/frontend-developer.md "Run frontend-developer agent on <AppName>, <Framework>"

# Phase 3 — generate tests for an existing generated repo
claude --system .claude/agents/tester.md "Run tester agent on <AppName>_<Framework>"
```

### Individual skills (triggered in conversation)
```
"generate a READ from the repo"           → reverse-engg-analysis-doc
"evaluate the READ"                        → reverse-engg-analysis-doc-eval
"generate a TDD from the repo"            → technical-debt-doc
"evaluate the TDD"                         → technical-debt-doc-eval
"generate an ASD from the docs"           → arch-standard-doc
"evaluate the ASD"                         → arch-standard-doc-eval
"generate a design document"              → design-document
"evaluate the DD"                          → design-document-eval
"generate code from the design doc"       → code-generator
"evaluate the generated code"             → code-generator-eval
"generate tests for the repo"             → test-generator
"evaluate the generated tests"            → test-generator-eval
```

---

## Language Detection Points

The pipeline discovers languages at specific stages — nothing is hard-coded:

| Stage | What is detected | How |
|---|---|---|
| Phase 1 — READ | Source language | system-architect reads source file extensions, manifests, project files |
| Phase 1 — ASD | Target language + framework | arch-standard-doc reads `Architecture_Documentation.md` (first line declares language/framework) |
| Phase 1 — DD | Target tech stack confirmed | design-document combines ASD (target) with READ (source) + TDD (debt) |
| Phase 2 — code-generator | Framework suffix for repo name | Reads DD Section 1 "Technology Stack" → maps to framework name |
| Phase 3 — test-generator | Test framework | Reads manifest (`package.json` → Vitest, `pyproject.toml` → pytest, etc.) |

---

## Constraints

- **Source repos are read-only.** Never modify original source code files. All
  generated documents (READ, TDD, ASD, DD, reports) are written to the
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
| Architecture documentation | `Architecture_Documentation.md` | Source repo | `MyApp/Architecture_Documentation.md` |
| Reverse-Engineered Analysis Document | `Reverse_Engineered_Analysis_Document_<AppName>.md` | outputs/ | `outputs/Reverse_Engineered_Analysis_Document_MyApp.md` |
| Technical Debt Document | `Technical_Debt_Document_<AppName>.md` | outputs/ | `outputs/Technical_Debt_Document_MyApp.md` |
| Architecture Standards Document | `Architecture_Standards_Document_<Framework>.md` | outputs/ | `outputs/Architecture_Standards_Document_React.md` |
| Design Document | `Design_Document_<AppName>.md` | outputs/ | `outputs/Design_Document_MyApp.md` |
| Test Report | `Test_Report_<AppName>_<Framework>.md` | outputs/ | `outputs/Test_Report_MyApp_React.md` |
| Test Evaluation Report | `Test_Evaluation_Report_<AppName>_<Framework>.md` | evaluation_reports/ | `evaluation_reports/Test_Evaluation_Report_MyApp_React.md` |
| READ Evaluation | `Reverse_Engineered_Analysis_Document_Evaluation_Report_<AppName>.md` | evaluation_reports/ | `evaluation_reports/Reverse_Engineered_Analysis_Document_Evaluation_Report_MyApp.md` |
| TDD Evaluation | `Technical_Debt_Document_Evaluation_Report_<AppName>.md` | evaluation_reports/ | `evaluation_reports/Technical_Debt_Document_Evaluation_Report_MyApp.md` |
| ASD Evaluation | `Architecture_Standards_Document_Evaluation_Report_<Framework>.md` | evaluation_reports/ | `evaluation_reports/Architecture_Standards_Document_Evaluation_Report_React.md` |
| Design Document Evaluation | `Design_Document_Evaluation_Report_<AppName>.md` | evaluation_reports/ | `evaluation_reports/Design_Document_Evaluation_Report_MyApp.md` |
| Code Generation Evaluation | `Code_Evaluation_Report_<AppName>_<Framework>.md` | evaluation_reports/ | `evaluation_reports/Code_Evaluation_Report_MyApp_React.md` |
| Handoff files | `HANDOFF_PHASE<N>.md` | Handoff dir | `.claude/agents/handoff/HANDOFF_PHASE1.md` |

---

## Architecture Documentation (User-Provided Input)

Each source repo must contain an `Architecture_Documentation.md` file. The first line
declares the target language/framework (e.g. `TypeScript/React`). The remaining lines
list documentation URLs for the **target** framework/language. The ASD generator reads
these links to determine architecture standards for the target platform.

The content of `Architecture_Documentation.md` determines the target technology:
- React docs → target is React (language depends on whether TypeScript docs are also included)
- Django docs → target is Python/Django
- Spring Boot docs → target is Java/Spring
- .NET docs → target is C#/.NET

If no `Architecture_Documentation.md` is found, the ASD generator will ask the user
which target technology to use.

---

## Context Window Management

Each agent runs in an isolated claude session to prevent context overflow:

| Component | Estimated Tokens | Session |
|---|---|---|
| Orchestrator | ~9K | Main session (reads only handoff files) |
| system-architect | ~500K | Session 1 (isolated, released on completion) |
| frontend-developer | ~300K | Session 2 (isolated, released on completion) |
| tester | ~400K | Session 3 (isolated, released on completion) |

The orchestrator never reads source code, design documents, or generated repos.
It reads only the three handoff files (~100 lines each) and runs `ls` commands
to verify paths exist.
