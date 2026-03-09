---
agent: agent
description: Review a change for spec compliance, code quality, and test coverage
---

Review the recent changes to the Gallery app.

## What to check

### 1 — Spec compliance
Read `gallery-spec.md`. Verify that all changed behaviour matches what's described. Flag any divergence.

### 2 — Code conventions
Check against `.github/instructions/source-code.instructions.md`:
- Are Ionic/React conventions followed?
- Is state managed through the correct stores?
- Are native APIs guarded with `Capacitor.isNativePlatform()`?
- Is there any text overlapping images?

### 3 — Test coverage
Check `cypress/e2e/test.cy.ts`:
- Does every new/changed feature have a corresponding test?
- Do tests follow `.github/instructions/tests.instructions.md`?
- Run the suite: `npx cypress run --headless` — confirm all pass.

### 4 — Security
Flag any:
- Unvalidated user input rendered as HTML (XSS risk)
- Hardcoded credentials or API keys
- Exposed file paths or URIs in logs

## Output
Summarise findings as:
- **PASS** — no issues
- **WARN** — minor issues that should be fixed soon
- **FAIL** — blocking issues that must be fixed before the change ships
