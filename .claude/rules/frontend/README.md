# Frontend Coding Standards — React / TypeScript

## Purpose

This directory contains curated coding standards, styling guides, architecture
standards, and anti-pattern documentation for **React** applications written in
**TypeScript**. These rules serve as the authoritative reference for the migration
pipeline when the target framework is React and the target language is TypeScript.

These rules **replace** the runtime ASD generation approach (arch-standard-doc skill)
with pre-authored, version-controlled standards that are deterministic and do not
depend on external URL fetching. The arch-standard-doc and arch-standard-doc-eval
skills are retained as a deprecated fallback.

## How the Pipeline Consumes These Rules

All three pipeline phases reference these rules when the user specifies
**React** as the framework and **TypeScript** as the language.

| Phase | Agent | How Rules Are Used |
|---|---|---|
| Phase 1 | system-architect | Design Document (DD) generation references architecture-standards and coding-standards instead of a generated ASD |
| Phase 2 | frontend-developer | Code generation uses coding-standards, styling-guide, and architecture-standards for implementation decisions |
| Phase 3 | tester | Test generation uses coding-standards (testing section) and anti-patterns for test case design |

### Required User Inputs

The pipeline always requires three inputs from the user:

1. **Source Repository** — path to the source code being migrated
2. **Framework** — target framework (e.g., `React`)
3. **Language** — target language (e.g., `TypeScript`)

The framework and language determine which rules directory is loaded:
`.claude/rules/frontend/` for React/TypeScript.

## Directory Structure

```
.claude/rules/frontend/
├── README.md                          # This file
├── coding-standards/
│   ├── typescript.md                  # TypeScript language standards
│   ├── react-components.md            # React component standards
│   ├── hooks.md                       # React hooks standards
│   ├── state-management.md            # State management patterns
│   ├── testing.md                     # Testing standards (Vitest, RTL, Playwright)
│   └── error-handling.md              # Error handling and observability
├── styling-guide/
│   ├── css-methodology.md             # CSS approach (modules, utility-first, tokens)
│   ├── design-tokens.md               # Design token definitions and usage
│   ├── responsive-design.md           # Responsive and adaptive layout standards
│   └── accessibility.md               # WCAG compliance and a11y patterns
├── architecture-standards/
│   ├── project-structure.md           # Folder layout and module organization
│   ├── routing.md                     # Routing and navigation patterns
│   ├── data-fetching.md               # API layer, caching, server state
│   ├── security.md                    # Auth, XSS prevention, CSP, secrets
│   ├── performance.md                 # Bundle optimization, lazy loading, profiling
│   └── ci-cd.md                       # Build pipeline, linting, formatting, quality gates
└── anti-patterns/
    ├── react-anti-patterns.md         # Common React mistakes to avoid
    ├── typescript-anti-patterns.md    # TypeScript misuse patterns
    └── architecture-anti-patterns.md  # Structural and design anti-patterns
```

## Relationship to Deprecated ASD Approach

| Aspect | ASD Approach (deprecated) | Rules Approach (current) |
|---|---|---|
| Source of truth | Generated at runtime from URLs | Pre-authored markdown files in `.claude/rules/` |
| Determinism | Varies by URL availability and content | Deterministic — same rules every run |
| Maintenance | Re-fetch on each run | Version-controlled, reviewed via PR |
| Scope | Single monolithic document | Modular files organized by concern |
| Skill trigger | `/arch-standard-doc` | Framework + Language args to pipeline |

The arch-standard-doc and arch-standard-doc-eval skills remain available for cases
where a user prefers runtime generation from documentation URLs, but the rules-based
approach is the recommended default.

## Adding Rules for Other Stacks

To support a different target stack, create a parallel directory:

```
.claude/rules/backend/           # e.g., Python/Django, Java/Spring
.claude/rules/fullstack/         # e.g., Next.js (SSR + API routes)
.claude/rules/mobile/            # e.g., React Native, Flutter
```

Each directory follows the same four sub-directory structure (coding-standards,
styling-guide, architecture-standards, anti-patterns) with content specific to
that stack.
