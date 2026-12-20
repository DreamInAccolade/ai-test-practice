---
name: generate-e2e
description: Generate Playwright TypeScript browser tests from an approved test plan in specs/, using the page objects and fixtures of this framework. Use when asked to write, add or generate UI or end-to-end tests.
argument-hint: '[path to a plan in specs/] [optional scenario numbers]'
allowed-tools: Read Grep Glob Edit Write Bash(npx playwright test *) Bash(npm run lint) Bash(npm run typecheck)
---

# Generate end-to-end tests

Generate browser tests for: $ARGUMENTS

## Before you write anything

1. Read the plan. If its status is still DRAFT, stop and ask the human to approve it first.
2. Read `CLAUDE.md`, `src/fixtures/test.ts` and the page objects in `src/pages/` that the scenarios touch.
3. Read one existing spec of the same area and follow its style. See [conventions.md](conventions.md).

## Steps

1. For each scenario marked UI in the plan, decide the arrange, act and assert parts.
   Arrange through the API (`api` fixture and factories) whenever the setup is not the behaviour under test.
2. If a locator or action is missing, add it to the page object (role or label locators first). Do not put locators in the spec.
3. Write the tests in `tests/e2e/<area>/<feature>.spec.ts`. One behaviour per test. Start the file with `// spec: specs/<plan>.md`.
4. Assert what the user gets, with exact values from the plan: text, URL, state. For anything saved, confirm through the API too.
5. Run only the new file: `npx playwright test <file> --project=chromium`. Then run it 3 more times with `--repeat-each=3` to catch flakiness.
6. If a test fails, follow "When a test fails" in `CLAUDE.md`. A failure caused by the application is reported, not hidden.
7. Report: files changed, scenarios covered, scenarios NOT automated and why, and any suspected application defect.

## Output

New or changed files under `tests/e2e/` and `src/pages/`, all passing lint and type check, plus the report.

## Example

`/generate-e2e specs/invoice-cancel.md 1.1 1.2`

## Check your work

- Each test passes alone (`-g "<title>"`) and in parallel with the rest of the file.
- No `waitForTimeout`, no `test.skip`, no CSS or XPath locator, no credential in the file.
- Each test has at least one assertion on a business result, not only "page is visible".

## Restrictions

- Never edit files under `app/`. Never use real data. Never weaken an assertion to get a pass.
- Tests write only to the Acme company.

## Troubleshooting

- A locator matches 2 elements: narrow it with a parent role (`getByRole('row', ...)`) rather than `.first()`.
- A value is right but arrives late: assert with `await expect(locator).toHaveText(...)`, it retries by itself.
- The plan step cannot be done in the UI: say so in the report. Do not invent a different step.
