# Vibe Coding Migration Project

A **language-agnostic application migration pipeline** powered by Claude Code. It takes any source code repository — regardless of language or framework — and produces a fully generated, tested, and evaluated target application in a different technology stack.

The pipeline requires **three inputs** from the user:
1. **Source Repository** — your source code (any language)
2. **Framework** — target framework (e.g., `React`, `Django`, `Spring`)
3. **Language** — target language (e.g., `TypeScript`, `Python`, `Java`)

The **source language** is detected automatically. The **target language and framework** determine which pre-authored **coding standards rules** (`.claude/rules/<role>/`) are loaded — replacing the deprecated ASD approach.

---

## Prerequisites

- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated
- A source repository placed inside this project directory
- Coding standards rules for your target stack at `.claude/rules/<role>/` (React/TypeScript rules are included)

---

## Quick Start

### 1. Prepare your source repo

Place your source code folder at the project root:

```
Vibe Coding Migration Project/
├── YourApp/                              # Your source repo goes here
│   └── <source code>                     # Any language: VB.NET, Java, Python, COBOL, etc.
├── .claude/rules/frontend/               # Pre-authored React/TypeScript rules (included)
└── ...
```

### 2. Run the pipeline

Provide all three required inputs — source repo, framework, and language:

```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on YourApp, React, TypeScript"
```

That's it. The pipeline runs 3 phases automatically and produces a fully generated, tested repo at `YourApp_React/`.

### Supported target stacks

| Framework | Language | Rules Directory |
|---|---|---|
| React | TypeScript | `.claude/rules/frontend/` (included) |
| Vue | TypeScript | `.claude/rules/frontend/` |
| Angular | TypeScript | `.claude/rules/frontend/` |
| Django | Python | `.claude/rules/backend/` (author rules first) |
| Spring | Java | `.claude/rules/backend/` (author rules first) |
| .NET | C# | `.claude/rules/backend/` (author rules first) |

---

## How It Works

```
YourApp/ + React + TypeScript    <- 3 required user inputs
   |
   v
Phase 1: system-architect
   |  Reads source code (any language)
   |  Generates READ (Reverse-Engineered Analysis Document)
   |  Generates TDD (Technical Debt Document)
   |  Generates DD (Design Document) using READ + TDD + coding standards rules
   |  Evaluates each document for quality
   |  All docs -> outputs/, evals -> evaluation_reports/
   |
   v
Phase 2: frontend-developer
   |  Reads the DD + coding standards rules
   |  Generates full source code in the target stack
   |  Creates YourApp_React/ directory
   |  Evaluates generated code quality + rules compliance
   |
   v
Phase 3: tester
   |  Reads the generated repo + coding standards rules
   |  Generates unit and integration tests
   |  Runs all tests, fixes failures
   |  Produces test report and evaluation
   |
   v
Done -- YourApp_React/ is ready
```

Each phase runs in an **isolated Claude session** to avoid context window limits. State passes between sessions via handoff files in `.claude/agents/handoff/`.

---

## Commands Reference

### Full Pipeline

Run all 3 phases end-to-end with a single command:

```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on <SourceRepo>, <Framework>, <Language>"
```

**Example:**
```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on Accounting-Basic, React, TypeScript"
```

### Individual Agent Commands

Run phases one at a time when you want more control:

```bash
# Phase 1 -- Analyse source repo (generates READ, TDD, DD + evals using rules)
claude --system .claude/agents/system-architect.md "Run system-architect agent on <SourceRepo>, <Framework>, <Language>"

# Phase 2 -- Generate code from DD + coding standards rules
claude --system .claude/agents/frontend-developer.md "Run frontend-developer agent on <AppName>, <Framework>, <Language>"

# Phase 3 -- Generate tests using coding standards rules
claude --system .claude/agents/tester.md "Run tester agent on <AppName>_<Framework>, <Framework>, <Language>"
```

**Example (Accounting-Basic migrated to React/TypeScript):**
```bash
claude --system .claude/agents/system-architect.md "Run system-architect agent on Accounting-Basic, React, TypeScript"
claude --system .claude/agents/frontend-developer.md "Run frontend-developer agent on Accounting-Basic, React, TypeScript"
claude --system .claude/agents/tester.md "Run tester agent on Accounting-Basic_React, React, TypeScript"
```

### Individual Skill Commands

Skills are triggered as slash commands inside a Claude Code conversation. Each takes specific arguments.

#### Generators (6)

| Skill | Command | Arguments | Purpose |
|---|---|---|---|
| reverse-engg-analysis-doc | `/reverse-engg-analysis-doc <SourceRepo>` | Source repo path | Reverse-engineer analysis document from source code |
| technical-debt-doc | `/technical-debt-doc <SourceRepo>` | Source repo path | Document technical debt from source code |
| arch-standard-doc | `/arch-standard-doc <SourceRepo>` | Source repo path | (deprecated) ASD from documentation URLs |
| design-document | `/design-document <SourceRepo>, <Framework>, <Language>` | Source repo + framework + language | Design document combining READ + TDD + rules |
| code-generator | `/code-generator <AppName>, <Framework>, <Language>` | App name + framework + language | Generate code repo from DD + rules |
| test-generator | `/test-generator <AppName>, <Framework>, <Language>` | App name + framework + language | Generate tests using rules |

#### Evaluators (6)

| Skill | Command | Arguments | Purpose |
|---|---|---|---|
| reverse-engg-analysis-doc-eval | `/reverse-engg-analysis-doc-eval <SourceRepo>` | Source repo path | Evaluate READ quality (8 dimensions) |
| technical-debt-doc-eval | `/technical-debt-doc-eval <SourceRepo>` | Source repo path | Evaluate TDD quality (8 dimensions) |
| arch-standard-doc-eval | `/arch-standard-doc-eval <SourceRepo>` | Source repo path | (deprecated) Evaluate ASD quality (5 dimensions) |
| design-document-eval | `/design-document-eval <SourceRepo>, <Framework>, <Language>` | Source repo + framework + language | Evaluate DD quality (8 dimensions) |
| code-generator-eval | `/code-generator-eval <AppName>, <Framework>, <Language>` | App name + framework + language | Evaluate generated code (5 dimensions + anti-patterns) |
| test-generator-eval | `/test-generator-eval <AppName>, <Framework>, <Language>` | App name + framework + language | Evaluate generated tests (8 dimensions) |

#### Natural Language Triggers

You can also trigger skills by typing naturally in a Claude Code conversation:

```
"generate a READ from the repo"              -> reverse-engg-analysis-doc
"generate a TDD from the repo"               -> technical-debt-doc
"generate a design document"                 -> design-document (needs Framework + Language)
"generate code from the design doc"          -> code-generator (needs Framework + Language)
"generate tests for the repo"               -> test-generator (needs Framework + Language)
"evaluate the READ"                          -> reverse-engg-analysis-doc-eval
"evaluate the TDD"                           -> technical-debt-doc-eval
"evaluate the DD"                            -> design-document-eval (needs Framework + Language)
"evaluate the generated code"               -> code-generator-eval (needs Framework + Language)
"evaluate the generated tests"              -> test-generator-eval (needs Framework + Language)
```

### Step-by-Step Manual Order

When running skills manually, follow this order — each generator followed by its evaluator:

| Step | Generator | Evaluator |
|---|---|---|
| 1 | `/reverse-engg-analysis-doc <SourceRepo>` | `/reverse-engg-analysis-doc-eval <SourceRepo>` |
| 2 | `/technical-debt-doc <SourceRepo>` | `/technical-debt-doc-eval <SourceRepo>` |
| 3 | `/design-document <SourceRepo>, <Framework>, <Language>` | `/design-document-eval <SourceRepo>, <Framework>, <Language>` |
| 4 | `/code-generator <AppName>, <Framework>, <Language>` | `/code-generator-eval <AppName>, <Framework>, <Language>` |
| 5 | `/test-generator <AppName>, <Framework>, <Language>` | `/test-generator-eval <AppName>, <Framework>, <Language>` |

**Example (full manual run for Accounting-Basic targeting React/TypeScript):**

```bash
# In a Claude Code conversation:
/reverse-engg-analysis-doc Accounting-Basic
/reverse-engg-analysis-doc-eval Accounting-Basic
/technical-debt-doc Accounting-Basic
/technical-debt-doc-eval Accounting-Basic
/design-document Accounting-Basic, React, TypeScript
/design-document-eval Accounting-Basic, React, TypeScript
/code-generator Accounting-Basic, React, TypeScript
/code-generator-eval Accounting-Basic, React, TypeScript
/test-generator Accounting-Basic, React, TypeScript
/test-generator-eval Accounting-Basic, React, TypeScript
```

---

## Output Artifacts

All generated documents go to `outputs/`, all evaluation reports go to `evaluation_reports/`, and the generated code goes to `<AppName>_<Framework>/`.

### Documents (in `outputs/`)

| Artifact | File Pattern | Example |
|---|---|---|
| Reverse-Engineered Analysis Document | `Reverse_Engineered_Analysis_Document_<App>.md` | `Reverse_Engineered_Analysis_Document_MyApp.md` |
| Technical Debt Document | `Technical_Debt_Document_<App>.md` | `Technical_Debt_Document_MyApp.md` |
| Design Document | `Design_Document_<App>.md` | `Design_Document_MyApp.md` |
| Test Report | `Test_Report_<App>_<Framework>.md` | `Test_Report_MyApp_React.md` |

### Evaluation Reports (in `evaluation_reports/`)

| Artifact | File Pattern | Example |
|---|---|---|
| READ Evaluation | `Reverse_Engineered_Analysis_Document_Evaluation_Report_<App>.md` | `...Evaluation_Report_MyApp.md` |
| TDD Evaluation | `Technical_Debt_Document_Evaluation_Report_<App>.md` | `...Evaluation_Report_MyApp.md` |
| DD Evaluation | `Design_Document_Evaluation_Report_<App>.md` | `...Evaluation_Report_MyApp.md` |
| Code Evaluation | `Code_Evaluation_Report_<App>_<Framework>.md` | `Code_Evaluation_Report_MyApp_React.md` |
| Test Evaluation | `Test_Evaluation_Report_<App>_<Framework>.md` | `Test_Evaluation_Report_MyApp_React.md` |

### Generated Repo

| Artifact | Pattern | Example |
|---|---|---|
| Generated repo | `<App>_<Framework>/` | `MyApp_React/` |
| Source code | `<App>_<Framework>/src/` | `MyApp_React/src/` |
| Tests | `<App>_<Framework>/tests/` | `MyApp_React/tests/` |

---

## Project Structure

```
Vibe Coding Migration Project/
├── README.md                             # This file
├── CLAUDE.md                             # Pipeline instructions for Claude Code
├── .claude/
│   ├── agents/
│   │   ├── orchestrator.md               # Launches all 3 phases sequentially
│   │   ├── system-architect.md           # Phase 1 agent
│   │   ├── frontend-developer.md         # Phase 2 agent
│   │   ├── tester.md                     # Phase 3 agent
│   │   └── handoff/                      # Inter-agent state files
│   │       └── HANDOFF_TEMPLATE.md       # Reference format for handoff files
│   ├── rules/                            # Pre-authored coding standards
│   │   └── frontend/                     # React / TypeScript standards
│   │       ├── coding-standards/         # Language & framework conventions
│   │       ├── styling-guide/            # CSS, tokens, responsive, a11y
│   │       ├── architecture-standards/   # Structure, routing, data, security, CI
│   │       └── anti-patterns/            # Patterns to avoid
│   └── skills/                           # 12 skills (6 generators + 6 evaluators)
│       ├── reverse-engg-analysis-doc/    # READ generator
│       ├── reverse-engg-analysis-doc-eval/
│       ├── technical-debt-doc/           # TDD generator
│       ├── technical-debt-doc-eval/
│       ├── arch-standard-doc/            # (deprecated) ASD generator
│       ├── arch-standard-doc-eval/       # (deprecated) ASD evaluator
│       ├── design-document/              # DD generator (uses rules)
│       ├── design-document-eval/
│       ├── code-generator/               # Code generator (uses rules)
│       ├── code-generator-eval/
│       ├── test-generator/               # Test generator (uses rules)
│       └── test-generator-eval/
├── templates/                            # Document templates used by skills
├── execution_guides/                     # Per-skill extraction guides
├── outputs/                              # ALL generated documents
├── evaluation_reports/                   # ALL evaluation reports
├── <SourceRepo>/                         # Your source code (read-only)
│   └── <source code>
└── <SourceRepo>_<Framework>/             # Generated output repo
    ├── src/                              # Generated source code
    ├── tests/                            # Generated tests
    └── <manifest>                        # package.json, pom.xml, etc.
```

---

## Constraints

- **Source repos are read-only** — original source code is never modified
- **No hard-coded secrets** — use `.env` files, never commit them (only `.env.example`)
- **Tests must pass** — failing tests are fixed or skipped with documented reasons
- **Three required inputs** — SourceRepo, Framework, and Language are always provided by the user
- **Coding standards rules** — pre-authored in `.claude/rules/<role>/`, not generated at runtime
- **Documents go to `outputs/`** — never written into the source repo
- **Evaluations go to `evaluation_reports/`** — separate from generated documents
