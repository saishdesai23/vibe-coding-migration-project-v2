---
name: arch-standard-doc
description: >
  Generate an Architecture Standards Document from a set of reference links pointing
  to official language or framework documentation. Use this skill whenever the user
  provides documentation URLs and asks to create, generate, produce, or build an
  Architecture Standards Document, ASD, architecture doc, or architecture standards.
  Also trigger when the user says things like 'populate the ASD template', 'fill in
  the architecture document from these links', or 'create architecture standards for
  [technology]'. The output is a fully populated markdown ASD file.
---

# Architecture Standards Document Generator

Generates a populated Architecture Standards Document from official documentation links, using a technology-agnostic template as the base structure. Works for any language or framework.

## Directory Layout

```
<ProjectRoot>/
├── templates/
│   └── Architecture_Standards_Document_Template.md   ← input template
├── execution_guides/
│   └── Architecture_Standards_Document_Guide.md      ← extraction reference (read once upfront)
├── outputs/
│   └── Architecture_Standards_Document_<Framework>.md  ← output written here
└── <SourceRepo>/
    └── Architecture_Documentation.md                 ← input: language declaration + reference URLs
```

## Inputs

| Input | Source | Description |
|---|---|---|
| Architecture Documentation | `<SourceRepo>/Architecture_Documentation.md` | First line declares the language/framework (e.g., `TypeScript/React`). The **framework** from this line becomes the `<Framework>` used in the output filename. Remaining lines are reference URLs to official docs. If not found in the source repo, ask the user for the path. |
| Template | `templates/Architecture_Standards_Document_Template.md` | The base template to populate. Use the user's own version if explicitly provided; otherwise use this path. |
| Extraction guide | `execution_guides/Architecture_Standards_Document_Guide.md` | Section-by-section extraction map with fallback guidance. **Read once in Step 1 — do not re-read per section.** |

**Framework** = derived from the first line of `Architecture_Documentation.md`. Parse the `language/framework` declaration and use the **framework** part (e.g., `TypeScript/React` → Framework is `React`, `Python/Django` → Framework is `Django`). If only a language is declared (e.g., `Python`), use the language as the Framework.

If any input is missing, ask the user before proceeding.

## Output

| Output | Path |
|---|---|
| Populated Architecture Standards Document | `outputs/Architecture_Standards_Document_<Framework>.md` |

If the calling agent provided an explicit output path (e.g., via OUTPUT_DIR), use that instead.

---

## Template Section Checklist

Carry this compact checklist — do not hold the full ~500-line template in working context during extraction:

| Section | Contents |
|---|---|
| Header | Document title, version, status, owner, audience, date |
| Document Control | Revision history, approvals, scope |
| §1 | Core Design Principles (1.1–1.11): Declarative, Component-Based, Unidirectional Data Flow, SRP, Separation of Concerns, Explicit Over Implicit, Immutability, Fail Fast, Testability, Idempotency, Summary table |
| §2 | Project Structure & Organization: Feature-based org, canonical directory structure, feature module structure, module boundaries, naming conventions |
| §3 | Component & Module Standards: Component model, composition patterns, purity rules, calling conventions |
| §4 | State Management Patterns: State hierarchy, local/shared/global/remote state primitives |
| §5 | Data Access & API Patterns: Data-fetching patterns, API client layer, error/loading/success states |
| §6 | Routing & Navigation: Router library, route definitions, guards, programmatic navigation |
| §7 | Security Standards: XSS prevention, auth token storage, input validation, secret management |
| §8 | Accessibility Standards: WCAG compliance, semantic HTML, keyboard navigation, ARIA, testing |
| §9 | Performance Standards: Memoization, lazy loading, code splitting, metrics (LCP/INP/CLS) |
| §10 | Testing Standards: Test runner, assertion library, component/hook/E2E testing patterns |
| §11 | CI/CD & Code Quality: Linting, formatting, type-checking, pre-commit hooks, pipeline stages |
| §12 | Error Handling & Observability: Error boundaries, structured logging, observability platform |
| §13 | Architecture Decision Records (ADRs): ADR template, example decisions |
| §14 | Technology Addendum Framework: Addenda list for current tech stack |
| Glossary | Technology-specific terms + baseline glossary |
| Appendix A | Quick Reference — all rules summarized as one-liners |

---

## Generic Section-to-Source Mapping

This table maps each template section to what to look for in **any** technology's documentation. The extraction guide provides additional technology-specific examples — but this generic mapping is the primary driver.

| Section | What to extract from reference docs | Fallback if docs are silent |
|---|---|---|
| §1 Core Principles | Design philosophy, "rules" pages, "thinking in [X]" guides, purity/immutability statements | Keep baseline principles; ground each in the technology's actual model |
| §2 Project Structure | Official project scaffolding guides, CLI `create` output, recommended directory layouts | Feature-based organization with technology-appropriate file extensions |
| §3 Component/Module | Component/module model docs, composition patterns, lifecycle docs | Purity rules, single responsibility per module, official calling conventions |
| §4 State Management | Built-in state primitives, official state management recommendations, hook/decorator docs | Map state hierarchy: local → shared → global → remote → URL state |
| §5 Data Access | Data-fetching patterns, ORM/query docs, API client patterns, async patterns | Centralized API layer, explicit loading/error/success states |
| §6 Routing | Router library docs, route definition patterns, navigation guards | Standard router for the ecosystem, central route config, guard patterns |
| §7 Security | Security guides, XSS/CSRF/injection warnings, auth patterns | OWASP top 10 adapted to the technology's runtime |
| §8 Accessibility | Accessibility guides, ARIA component docs, semantic element docs | WCAG 2.1 AA, semantic HTML, keyboard focus, `axe-core` in CI |
| §9 Performance | Performance optimization APIs, memoization, lazy loading, profiling docs | Core Web Vitals targets, bundle size limits, code splitting |
| §10 Testing | Test framework docs, official testing recommendations, mock/stub patterns | Technology's standard test runner + assertion library + E2E tool |
| §11 CI/CD | Linting/formatting tool docs, type-checker docs | Technology's standard linter + formatter + type-checker + CI pipeline |
| §12 Error Handling | Error boundary/handler patterns, logging framework docs | Structured error types, observability platform integration, no raw stack traces to users |
| §13 ADRs | Not in reference links | Keep baseline ADR structure; add technology-specific example decisions |
| §14 Addenda | Not in reference links | Update example addenda list to reflect current technology stack |
| Glossary | Terminology from fetched docs | Add technology-specific terms alongside baseline entries |
| Appendix A | Summarize all rules extracted above | One-liner per rule, technology-specific |

---

## Step-by-Step Process

### Step 1 — Load References (once)

1. Read `execution_guides/Architecture_Standards_Document_Guide.md` in full. Retain in context — do **not** re-read per section.
2. Note the Template Section Checklist above — this is your completeness tracker. Do **not** carry the full template in working context during extraction.
3. Locate `Architecture_Documentation.md` in the source repo (or path provided by user).
4. Read the **first line** to extract language/framework. Derive the Framework name.
5. Parse all remaining lines as reference URLs.
6. Note today's date for the document header.

**After reading the first line, announce the detected technology:**
> Detected language/framework: **[Language/Framework]**. Proceeding to generate the [Framework] Architecture Standards Document.

If the first line is missing, doesn't follow `language/framework` format, or is ambiguous — stop and ask the user to confirm before continuing.

### Step 2 — Fetch All Reference Content (parallel)

Use `WebFetch` to retrieve **all** reference URLs in parallel. Do not interleave fetching and writing.

**Fetching strategy:**
- Fetch each URL from `Architecture_Documentation.md`
- If a page is an index linking to sub-pages, also fetch 2–3 of the most architecturally relevant sub-pages (design philosophy, rules, API reference)
- Look for: design philosophy paragraphs, "rules" callouts, "pitfall" warnings, API reference signatures, "thinking in [X]" guides

**After fetching, build a content index** — a mental map of which fetched page covers which template sections. This avoids re-scanning all pages for every section.

### Step 3 — Populate and Write the Document

Read `templates/Architecture_Standards_Document_Template.md` as the structural skeleton. Iterate through each section and fill it in a single pass using the fetched content and the Generic Section-to-Source Mapping above.

**For each section:**
1. Check the content index for matching fetched content
2. Extract rules, patterns, and official guidance
3. If content is sparse → apply fallback from the mapping table or extraction guide
4. Ground each principle/rule in the technology's actual model — no generic filler

**Content priority order:**
1. Direct quote or paraphrase from official docs (cite the source URL)
2. Well-established community convention for the technology (label as such)
3. Baseline template text adapted to the technology

**Technology-specific adaptations required:**

| Template Element | What to Adapt |
|---|---|
| Document title | `[Framework] Architecture Standards Document` |
| §1 Core Principles | Ground each in the technology's actual design model |
| §2 Project Structure | Use the technology's real file extensions and directory conventions |
| §3 Component/Module | Reflect the technology's actual component/module model |
| §4 State Management | List the technology's actual state primitives and libraries |
| §5 Data Access | Reference the technology's standard data-fetching and API client patterns |
| §6 Routing | Name the standard routing library and conventions |
| §7 Security | Apply security rules relevant to the technology's runtime |
| §8 Accessibility | Reference applicable accessibility tooling and patterns |
| §9 Performance | Reference the technology's actual performance optimization APIs |
| §10 Testing | Reference the technology's actual test runner, assertion library, mocking approach |
| §11 CI/CD | Include the technology's linting, formatting, and type-checking tools |
| §12 Error Handling | Reference the technology's error boundary patterns and logging conventions |
| §13 ADRs | Add technology-specific ADR examples |
| §14 Addenda | Update example addenda list for current stack |
| Glossary | Add technology-specific terms |
| Appendix A | Update all quick-reference rules to be technology-specific |

**Rules:**
- Never leave a section empty. Apply fallback if official docs are silent.
- Preserve all baseline principles — add technology layer on top, never remove.
- Where a section is less relevant (e.g., routing for a pure library), note the difference and provide the technology's equivalent concept.

**Document header:** Set technology name, version `1.0`, status `Draft`, date as current month/year.

**Document metadata:**

| Field | Value |
|---|---|
| Produced by | `Claude (arch-standard-doc skill)` |
| Version | `1.0` |
| Status | `Draft` |
| Date | Current month/year |

### Step 4 — Quality Gate

Before writing the output file, verify:

- [ ] Document title updated with Framework name (e.g., "React Architecture Standards Document")
- [ ] All `[placeholder]` tokens replaced or noted as "to be filled by team"
- [ ] §1 principles grounded in official documentation where possible
- [ ] §3 reflects actual component/module model of the technology
- [ ] §4 references the technology's actual state primitives
- [ ] §5 references the technology's actual data-fetching patterns
- [ ] §9 references the technology's actual performance optimization APIs
- [ ] §10 references the technology's actual testing toolchain
- [ ] §11 references the technology's actual linting/formatting tools
- [ ] No section left entirely empty — fallback applied where docs are silent
- [ ] Glossary updated with technology-specific terms
- [ ] Appendix A quick-reference reflects technology-specific rules
- [ ] All cited URLs are from the fetched reference links

Fix any failures before writing.

### Step 5 — Write Output

```bash
mkdir -p outputs
# Write to: outputs/Architecture_Standards_Document_<Framework>.md
```

Confirm the resolved output path to the user before writing.

### Step 6 — Post-Write Verification

After writing the output file, perform the following verification checks:

1. **File existence check** — Confirm the output file exists and is non-empty:
   ```bash
   wc -l "outputs/Architecture_Standards_Document_<Framework>.md"
   ```

2. **Truncation detection** — Read the last 10 lines of the written file. Verify the document ends with a complete section (not mid-sentence, mid-table, or mid-code-block). If the file ends abruptly, re-extract the truncated section and append it.

3. **Section completeness** — Grep the written file for all expected top-level headings from the template (all 14 sections plus Glossary and Appendix). Every section must be present. Report any missing sections.

4. **Placeholder scan** — Search the written file for any remaining `[placeholder]`, `[TODO]`, `[TBD]`, `{{placeholder}}`, or `<placeholder>` markers. Each found marker is a completeness failure — go back and fill it with extracted content.

5. **Minimum length check** — Verify the file is at least 200 lines. A shorter document likely indicates incomplete extraction.

**Gate:** If any check fails, fix the issue and re-write the file before presenting results. Do not present a truncated or incomplete document as final output.

---

## Token Budget Guidelines

| Practice | Saves |
|---|---|
| Read extraction guide once (Step 1), not per-section | ~14 file reads eliminated |
| Generic section mapping inline in SKILL.md | Guide serves as supplement, not primary driver — works for any technology |
| Parallel WebFetch of all URLs in Step 2 | No sequential round-trips |
| Template as skeleton at write time, not carried in full context | ~500 lines freed from working context |
| Single mapping+writing pass (Step 3) | Eliminated separate "map" and "write" steps |
| No `present_files` call | Removed non-existent tool invocation |

## Language/Framework Quick Reference

If the extraction guide doesn't cover the detected technology, use these ecosystem defaults:

| Technology | Test Runner | Linter | Formatter | Router | State |
|---|---|---|---|---|---|
| React (TS) | Vitest / Jest | ESLint + react-hooks plugin | Prettier | React Router | useState / Zustand / TanStack Query |
| Vue (TS) | Vitest | ESLint + vue plugin | Prettier | Vue Router | Pinia / composables |
| Angular | Karma / Jest | ESLint + angular plugin | Prettier | Angular Router | Services / NgRx / Signals |
| Python/Django | pytest | Ruff / flake8 | Black / Ruff | Django URL conf | Django ORM / context |
| Python/FastAPI | pytest | Ruff / flake8 | Black / Ruff | FastAPI Router | Pydantic models / depends |
| Java/Spring | JUnit 5 | Checkstyle / SpotBugs | google-java-format | Spring MVC | Spring beans / @Service |
| Go | go test | golangci-lint | gofmt | gorilla/mux / chi | structs / context |
| C#/.NET | xUnit / NUnit | Roslyn analyzers | dotnet format | ASP.NET routing | DI / MediatR |
| Ruby/Rails | RSpec / Minitest | RuboCop | RuboCop | Rails routes | ActiveRecord / concerns |
| Rust | cargo test | clippy | rustfmt | actix-web / axum | owned types / Arc<Mutex> |
| Node.js | Vitest / Jest | ESLint | Prettier | Express / Fastify | in-memory / Redis |
