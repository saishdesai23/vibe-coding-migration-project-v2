# Test Generator — Execution Guide

Per-language implementation patterns for the test-generator skill. Read **only the
section matching the detected language** — do not load the entire file.

> **Rules precedence:** When coding standards rules exist at `.claude/rules/<role>/`,
> the rules-defined test patterns (from `coding-standards/testing.md`) take precedence
> over the generic patterns in this guide for: test infrastructure setup, query priorities,
> assertion patterns, mocking strategy, and coverage thresholds. This guide serves as a
> **fallback** for language-specific commands, dependency installation, and compile
> verification that rules may not cover.

---

## Language & Test Framework Detection

Detect the language and test framework from the repo manifest.

| Manifest Found | Language | Default Test Framework | Test Command |
|---|---|---|---|
| `package.json` + `tsconfig.json` | TypeScript | Vitest | `npx vitest run` |
| `package.json` (no tsconfig) | JavaScript | Vitest or Jest | `npx vitest run` or `npx jest` |
| `pyproject.toml` | Python | pytest | `python -m pytest` |
| `pom.xml` | Java | JUnit 5 | `mvn test` |
| `*.csproj` | C# | xUnit | `dotnet test` |
| `go.mod` | Go | go test + testify | `go test ./...` |
| `Cargo.toml` | Rust | cargo test | `cargo test` |
| `Gemfile` | Ruby | RSpec | `bundle exec rspec` |

If the manifest specifies a different test framework (e.g., Jest instead of Vitest),
use that instead of the default.

### Test Folder Convention

| Language | Unit test location | Integration test location |
|---|---|---|
| Python | `tests/unit/` | `tests/integration/` |
| TypeScript | `tests/unit/` or co-located `*.test.ts(x)` | `tests/integration/` |
| Java | `src/test/java/<package>/unit/` | `src/test/java/<package>/integration/` |
| Go | co-located `*_test.go` files | `integration_test/` or build-tagged files |
| C# | `<Project>.Tests/Unit/` | `<Project>.Tests/Integration/` |
| Rust | co-located `#[cfg(test)]` modules | `tests/` (integration tests) |
| Ruby | `spec/unit/` | `spec/integration/` |

---

## TypeScript

### Source File Patterns

```
src/**/*.ts, src/**/*.tsx
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `ls <repo>/node_modules/.package-lock.json` | `cd <repo> && npm install` |

### Test Runner Verification

```bash
cd <repo> && npx vitest run --reporter=verbose 2>&1 | tail -5
```

### Infrastructure Files

| Framework | Files to create |
|---|---|
| TypeScript/React | `tests/helpers/renderWithProviders.tsx`, `tests/helpers/mockApi.ts`, `tests/helpers/factories.ts` |
| TypeScript/Node | `tests/helpers/mockApi.ts`, `tests/helpers/factories.ts` |

### Compile Verification

```bash
npx tsc --noEmit
```

### Per-Category Test Command

```bash
npx vitest run <test-file-path>
```

### Full Suite with Coverage

```bash
cd <repo> && npx vitest run --coverage --reporter=verbose
```

Coverage install (if needed):
```bash
npm install -D @vitest/coverage-v8
```

### Skip Mechanism

```typescript
it.skip('reason', () => { ... })
```

### Test ID Comment Format

```typescript
// DD Test: UT-06
// DD Rule: RULE-01
```

---

## Python

### Source File Patterns

```
src/**/*.py
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `pip list 2>/dev/null \| grep pytest` | `cd <repo> && pip install -e ".[dev]"` |

### Test Runner Verification

```bash
cd <repo> && python -m pytest --co -q 2>&1 | tail -5
```

### Infrastructure Files

- `tests/conftest.py` (pytest fixtures)
- `tests/factories.py`

### Compile Verification

```bash
python -m py_compile tests/conftest.py tests/factories.py
```

### Per-Category Test Command

```bash
python -m pytest <test-file-path> -v
```

### Full Suite with Coverage

```bash
cd <repo> && python -m pytest --cov=src --cov-report=term-missing -v
```

Coverage install (if needed):
```bash
pip install pytest-cov
```

### Skip Mechanism

```python
@pytest.mark.skip(reason="...")
```

### Test ID Comment Format

```python
# DD Test: UT-06
# DD Rule: RULE-01
```

---

## Java

### Source File Patterns

```
src/main/java/**/*.java
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `mvn dependency:resolve -q` | `mvn install -DskipTests` |

### Test Runner Verification

```bash
cd <repo> && mvn test -Dtest=NoSuchTest -q 2>&1 | tail -5
```

### Infrastructure Files

- `src/test/java/<pkg>/TestFixtures.java`
- `src/test/java/<pkg>/MockConfig.java`

### Compile Verification

```bash
mvn test-compile -q
```

### Per-Category Test Command

```bash
mvn test -Dtest=<TestClass>
```

### Full Suite with Coverage

```bash
cd <repo> && mvn test jacoco:report
```

Coverage: Jacoco plugin in `pom.xml`.

### Skip Mechanism

```java
@Disabled("reason")
```

### Test ID Comment Format

```java
// DD Test: UT-06
// DD Rule: RULE-01
```

### Package Structure

Mirror `src/main/java/<pkg>/` structure under `src/test/java/<pkg>/`.

---

## Go

### Source File Patterns

```
internal/**/*.go, cmd/**/*.go (exclude *_test.go)
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `go mod verify` | `go mod download` |

### Test Runner Verification

```bash
cd <repo> && go test ./... -count=0 2>&1 | tail -5
```

### Infrastructure Files

- `internal/testutil/factories.go`
- `internal/testutil/helpers.go`

### Compile Verification

```bash
go build ./internal/testutil/...
```

### Per-Category Test Command

```bash
go test -v -run <TestFunc> ./<package>/
```

### Full Suite with Coverage

```bash
cd <repo> && go test -v -coverprofile=coverage.out ./... && go tool cover -func=coverage.out
```

Coverage: built-in.

### Skip Mechanism

```go
t.Skip("reason")
```

### Test ID Comment Format

```go
// DD Test: UT-06
// DD Rule: RULE-01
```

### Co-located Tests

Place test files alongside source files as `*_test.go`, not in a separate folder.

---

## C#

### Source File Patterns

```
**/*.cs (exclude *.Tests/)
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `dotnet restore` | `dotnet restore` |

### Test Runner Verification

```bash
cd <repo> && dotnet test --list-tests 2>&1 | tail -5
```

### Infrastructure Files

- `<Project>.Tests/Fixtures/`
- `<Project>.Tests/Helpers/`

### Compile Verification

```bash
dotnet build <Project>.Tests/
```

### Per-Category Test Command

```bash
dotnet test --filter <TestClass>
```

### Full Suite with Coverage

```bash
cd <repo> && dotnet test --collect:"XPlat Code Coverage"
```

Coverage install (if needed):
```bash
dotnet add package coverlet.collector
```

### Skip Mechanism

```csharp
[Fact(Skip = "reason")]
```

### Test ID Comment Format

```csharp
// DD Test: UT-06
// DD Rule: RULE-01
```

---

## Rust

### Source File Patterns

```
src/**/*.rs
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `cargo check` | `cargo build` |

### Test Runner Verification

```bash
cd <repo> && cargo test --no-run 2>&1 | tail -5
```

### Infrastructure Files

- `tests/common/mod.rs`

### Compile Verification

```bash
cargo test --no-run
```

### Per-Category Test Command

```bash
cargo test <test_name>
```

### Full Suite with Coverage

```bash
cd <repo> && cargo test 2>&1
```

Coverage (if available):
```bash
cargo install cargo-tarpaulin
cargo tarpaulin
```

### Skip Mechanism

```rust
#[ignore = "reason"]
```

### Test ID Comment Format

```rust
// DD Test: UT-06
// DD Rule: RULE-01
```

---

## Ruby

### Source File Patterns

```
lib/**/*.rb, app/**/*.rb
```

### Dependency Check & Install

| Check | Install if missing |
|---|---|
| `bundle check` | `bundle install` |

### Test Runner Verification

```bash
cd <repo> && bundle exec rspec --dry-run 2>&1 | tail -5
```

### Infrastructure Files

- `spec/spec_helper.rb`
- `spec/support/factories.rb`

### Compile Verification

```bash
ruby -c spec/spec_helper.rb
```

### Per-Category Test Command

```bash
bundle exec rspec <spec-file-path>
```

### Full Suite with Coverage

```bash
cd <repo> && bundle exec rspec --format documentation
```

Coverage: add `simplecov` gem.

### Skip Mechanism

```ruby
xit 'reason' do ... end
# or
skip 'reason'
```

### Test ID Comment Format

```ruby
# DD Test: UT-06
# DD Rule: RULE-01
```
