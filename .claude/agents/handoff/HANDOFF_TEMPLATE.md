# Agent Handoff Record

This file is written by an agent on completion and read by the orchestrator
to derive inputs for the next phase. Each field is required.

---

## Metadata

| Field | Value |
|---|---|
| Agent | {{AGENT_NAME}} |
| Phase | {{PHASE_NUMBER}} |
| Status | {{STATUS: ✅ Complete or ❌ Failed — step N}} |
| Timestamp | {{TIMESTAMP}} |

---

## Inputs Received

| Input | Path |
|---|---|
{{#inputs}}
| {{name}} | `{{path}}` |
{{/inputs}}

---

## Outputs Produced

| Output | Path | Verified |
|---|---|---|
{{#outputs}}
| {{name}} | `{{path}}` | {{✅ or ❌}} |
{{/outputs}}

---

## Derived Values for Next Phase

These values are extracted by the orchestrator to construct the next agent's input.

| Key | Value |
|---|---|
{{#derived}}
| {{key}} | `{{value}}` |
{{/derived}}

---

## Eval Scores

| Eval Report | Score |
|---|---|
{{#scores}}
| {{report}} | {{score}} |
{{/scores}}

---

## Errors

{{#errors}}
- **{{step}}**: {{message}}
{{/errors}}
{{^errors}}
None.
{{/errors}}
