# Vibe Coding Migration Project

A **language-agnostic application migration pipeline** powered by Claude Code. It takes any source code repository — regardless of language or framework — and produces a fully generated, tested, and evaluated target application in a different technology stack.

Nothing is hard-coded. The pipeline discovers:
- **Source language** — detected automatically by reading the source repo
- **Target language and framework** — determined by the `Architecture_Documentation.md` you provide in the source repo (first line declares language/framework, remaining lines list documentation URLs)
- **Test framework** — detected from the generated project's manifest file

---

## Prerequisites

- [Claude Code CLI](https://docs.anthropic.com/en/docs/claude-code) installed and authenticated
- A source repository placed inside this project directory
- An `Architecture_Documentation.md` file inside the source repo (first line = target language/framework, then documentation URLs)

---

## Quick Start

### 1. Prepare your source repo

Place your source code folder at the project root:

```
Vibe Coding Migration Project/
├── YourApp/                              # Your source repo goes here
│   ├── <source code>                     # Any language: VB.NET, Java, Python, COBOL, etc.
│   └── Architecture_Documentation.md    # Target framework declaration + doc URLs
└── ...
```

### 2. Create `Architecture_Documentation.md`

Inside your source repo, create `Architecture_Documentation.md`. The **first line** declares the target language/framework (e.g. `TypeScript/React`). The remaining lines list documentation URLs for the target technology:

```markdown
TypeScript/React
https://react.dev/reference/react
https://www.typescriptlang.org/docs/
https://vitejs.dev/guide/
```

The first line determines what the app gets migrated to:

| First Line | Target Stack |
|---|---|
| `TypeScript/React` | TypeScript / React |
| `Python/Django` | Python / Django |
| `Java/Spring` | Java / Spring |
| `CSharp/.NET` | C# / .NET |
| `Go/Gin` | Go / Gin |
| `Ruby/Rails` | Ruby / Rails |

### 3. Run the pipeline

```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on YourApp"
```

That's it. The pipeline runs 3 phases automatically and produces a fully generated, tested repo at `YourApp_<Framework>/` (e.g. `YourApp_React/`).

---

## How It Works

```
YourApp/
   |
   v
Phase 1: system-architect
   |  Reads source code (any language)
   |  Generates READ (Reverse-Engineered Analysis Document)
   |  Generates TDD (Technical Debt Document)
   |  Generates ASD (Architecture Standards Document) from Architecture_Documentation.md
   |  Generates DD (Design Document) combining all three
   |  Evaluates each document for quality
   |  All docs -> outputs/, evals -> evaluation_reports/
   |
   v
Phase 2: frontend-developer
   |  Reads the DD (which specifies target language/framework)
   |  Generates full source code in the target stack
   |  Creates YourApp_<Framework>/ directory
   |  Evaluates generated code quality
   |
   v
Phase 3: tester
   |  Reads the generated repo
   |  Generates unit and integration tests
   |  Runs all tests, fixes failures
   |  Produces test report and evaluation
   |
   v
Done -- YourApp_<Framework>/ is ready
```

Each phase runs in an **isolated Claude session** to avoid context window limits. State passes between sessions via handoff files in `.claude/agents/handoff/`.

---

## Commands Reference

### Full Pipeline

Run all 3 phases end-to-end with a single command:

```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on <SourceRepo>"
```

**Example:**
```bash
claude --system .claude/agents/orchestrator.md "Run pipeline on Accounting-Basic"
```

### Individual Agent Commands

Run phases one at a time when you want more control:

```bash
# Phase 1 -- Analyse source repo (generates READ, TDD, ASD, DD + evals)
claude --system .claude/agents/system-architect.md "Run system-architect agent on <SourceRepo>"

# Phase 2 -- Generate code from Design Document
claude --system .claude/agents/frontend-developer.md "Run frontend-developer agent on <AppName>, <Framework>"

# Phase 3 -- Generate tests for the generated repo
claude --system .claude/agents/tester.md "Run tester agent on <AppName>_<Framework>"
```

**Example (Accounting-Basic migrated to React):**
```bash
claude --system .claude/agents/system-architect.md "Run system-architect agent on Accounting-Basic"
claude --system .claude/agents/frontend-developer.md "Run frontend-developer agent on Accounting-Basic, React"
claude --system .claude/agents/tester.md "Run tester agent on Accounting-Basic_React"
```

### Individual Skill Commands

Skills are triggered as slash commands inside a Claude Code conversation. Each takes specific arguments.

#### Generators (6)

| Skill | Command | Arguments | Purpose |
|---|---|---|---|
| reverse-engg-analysis-doc | `/reverse-engg-analysis-doc <SourceRepo>` | Source repo path | Reverse-engineer analysis document from source code |
| technical-debt-doc | `/technical-debt-doc <SourceRepo>` | Source repo path | Document technical debt from source code |
| arch-standard-doc | `/arch-standard-doc <SourceRepo>` | Source repo path (reads `Architecture_Documentation.md` inside) | Architecture standards from documentation URLs |
| design-document | `/design-document <SourceRepo>, <Framework>` | Source repo path + target framework | Design document combining READ + TDD + ASD |
| code-generator | `/code-generator <AppName>, <Framework>` | App name + target framework | Generate code repo from Design Document |
| test-generator | `/test-generator <AppName>, <Framework>` | App name + target framework | Generate tests for generated repo |

#### Evaluators (6)

| Skill | Command | Arguments | Purpose |
|---|---|---|---|
| reverse-engg-analysis-doc-eval | `/reverse-engg-analysis-doc-eval <SourceRepo>` | Source repo path | Evaluate READ quality (8 dimensions) |
| technical-debt-doc-eval | `/technical-debt-doc-eval <SourceRepo>` | Source repo path | Evaluate TDD quality (8 dimensions) |
| arch-standard-doc-eval | `/arch-standard-doc-eval <SourceRepo>` | Source repo path | Evaluate ASD quality (5 dimensions) |
| design-document-eval | `/design-document-eval <SourceRepo>, <Framework>` | Source repo path + target framework | Evaluate DD quality (8 dimensions) |
| code-generator-eval | `/code-generator-eval <AppName>, <Framework>` | App name + target framework | Evaluate generated code (5 dimensions) |
| test-generator-eval | `/test-generator-eval <AppName>, <Framework>` | App name + target framework | Evaluate generated tests (8 dimensions) |

#### Natural Language Triggers

You can also trigger skills by typing naturally in a Claude Code conversation:

```
"generate a READ from the repo"              -> reverse-engg-analysis-doc
"generate a TDD from the repo"               -> technical-debt-doc
"generate an ASD from the docs"              -> arch-standard-doc
"generate a design document"                 -> design-document
"generate code from the design doc"          -> code-generator
"generate tests for the repo"               -> test-generator
"evaluate the READ"                          -> reverse-engg-analysis-doc-eval
"evaluate the TDD"                           -> technical-debt-doc-eval
"evaluate the ASD"                           -> arch-standard-doc-eval
"evaluate the DD"                            -> design-document-eval
"evaluate the generated code"               -> code-generator-eval
"evaluate the generated tests"              -> test-generator-eval
```

### Step-by-Step Manual Order

When running skills manually, follow this order — each generator followed by its evaluator:

| Step | Generator | Evaluator |
|---|---|---|
| 1 | `/reverse-engg-analysis-doc <SourceRepo>` | `/reverse-engg-analysis-doc-eval <SourceRepo>` |
| 2 | `/technical-debt-doc <SourceRepo>` | `/technical-debt-doc-eval <SourceRepo>` |
| 3 | `/arch-standard-doc <SourceRepo>` | `/arch-standard-doc-eval <SourceRepo>` |
| 4 | `/design-document <SourceRepo>, <Framework>` | `/design-document-eval <SourceRepo>, <Framework>` |
| 5 | `/code-generator <AppName>, <Framework>` | `/code-generator-eval <AppName>, <Framework>` |
| 6 | `/test-generator <AppName>, <Framework>` | `/test-generator-eval <AppName>, <Framework>` |

**Example (full manual run for Accounting-Basic targeting React):**

```bash
# In a Claude Code conversation:
/reverse-engg-analysis-doc Accounting-Basic
/reverse-engg-analysis-doc-eval Accounting-Basic
/technical-debt-doc Accounting-Basic
/technical-debt-doc-eval Accounting-Basic
/arch-standard-doc Accounting-Basic
/arch-standard-doc-eval Accounting-Basic
/design-document Accounting-Basic, React
/design-document-eval Accounting-Basic, React
/code-generator Accounting-Basic, React
/code-generator-eval Accounting-Basic, React
/test-generator Accounting-Basic, React
/test-generator-eval Accounting-Basic, React
```

---

## Output Artifacts

All generated documents go to `outputs/`, all evaluation reports go to `evaluation_reports/`, and the generated code goes to `<AppName>_<Framework>/`.

### Documents (in `outputs/`)

| Artifact | File Pattern | Example |
|---|---|---|
| Reverse-Engineered Analysis Document | `Reverse_Engineered_Analysis_Document_<App>.md` | `Reverse_Engineered_Analysis_Document_MyApp.md` |
| Technical Debt Document | `Technical_Debt_Document_<App>.md` | `Technical_Debt_Document_MyApp.md` |
| Architecture Standards Document | `Architecture_Standards_Document_<Framework>.md` | `Architecture_Standards_Document_React.md` |
| Design Document | `Design_Document_<App>.md` | `Design_Document_MyApp.md` |
| Test Report | `Test_Report_<App>_<Framework>.md` | `Test_Report_MyApp_React.md` |

### Evaluation Reports (in `evaluation_reports/`)

| Artifact | File Pattern | Example |
|---|---|---|
| READ Evaluation | `Reverse_Engineered_Analysis_Document_Evaluation_Report_<App>.md` | `...Evaluation_Report_MyApp.md` |
| TDD Evaluation | `Technical_Debt_Document_Evaluation_Report_<App>.md` | `...Evaluation_Report_MyApp.md` |
| ASD Evaluation | `Architecture_Standards_Document_Evaluation_Report_<Framework>.md` | `...Evaluation_Report_React.md` |
| DD Evaluation | `Design_Document_Evaluation_Report_<App>.md` | `...Evaluation_Report_MyApp.md` |
| Code Evaluation | `Code_Evaluation_Report_<App>_<Framework>.md` | `Code_Evaluation_Report_MyApp_React.md` |
| Test Evaluation | `Test_Evaluation_Report_<App>_<Framework>.md` | `Test_Evaluation_Report_MyApp_React.md` |

### Generated Repo

| Artifact | Pattern | Example |
|---|---|---|
| Generated repo | `<App>_<Framework>/` | `MyApp_React/` |
| Source code | `<App>_<Framework>/src/` | `MyApp_React/src/` |
| Tests | `<App>_<Framework>/tests/` | `MyApp_React/tests/` |
| DD copy | `<App>_<Framework>/Design_Document_<App>.md` | `MyApp_React/Design_Document_MyApp.md` |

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
│   └── skills/                           # 12 skills (6 generators + 6 evaluators)
│       ├── reverse-engg-analysis-doc/    # READ generator
│       ├── reverse-engg-analysis-doc-eval/
│       ├── technical-debt-doc/           # TDD generator
│       ├── technical-debt-doc-eval/
│       ├── arch-standard-doc/            # ASD generator
│       ├── arch-standard-doc-eval/
│       ├── design-document/              # DD generator
│       ├── design-document-eval/
│       ├── code-generator/               # Code generator
│       ├── code-generator-eval/
│       ├── test-generator/               # Test generator
│       └── test-generator-eval/
├── templates/                            # Document templates used by skills
├── execution_guides/                     # Per-skill extraction guides
├── outputs/                              # ALL generated documents
├── evaluation_reports/                   # ALL evaluation reports
├── <SourceRepo>/                         # Your source code (read-only)
│   ├── Architecture_Documentation.md    # Target framework declaration + doc URLs
│   └── <source code>
└── <SourceRepo>_<Framework>/             # Generated output repo
    ├── src/                              # Generated source code
    ├── tests/                            # Generated tests
    ├── Design_Document_<App>.md          # Copy of DD for reference
    └── <manifest>                        # package.json, pom.xml, etc.
```

---

## Constraints

- **Source repos are read-only** — original source code is never modified
- **No hard-coded secrets** — use `.env` files, never commit them (only `.env.example`)
- **Tests must pass** — failing tests are fixed or skipped with documented reasons
- **Discover, don't assume** — languages and frameworks are detected at runtime, never hard-coded
- **Documents go to `outputs/`** — never written into the source repo
- **Evaluations go to `evaluation_reports/`** — separate from generated documents
