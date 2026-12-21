# InvoiceLab test framework

Playwright + TypeScript tests for InvoiceLab, an invoicing web app (Angular front end, Spring Boot API, PostgreSQL).
You are helping a QA engineer. Your job is to find defects and to keep the tests trustworthy, not to make tests pass.

## Commands

- `npm run app:up` starts InvoiceLab with Docker Compose at http://localhost:4200 (API docs at /swagger-ui.html)
- `npx playwright test --project=chromium --project=api` runs the main suite
- `npx playwright test tests/api/invoices.api.spec.ts --project=api` runs one file
- `npm run test:smoke`, `npm run test:a11y`, `npm run test:visual` run tagged subsets
- `npm run lint`, `npm run typecheck`, `npm run format` check and format the code
- `npm run lab -- status | reset | on <DEFECT> | off` controls the seed data and the planted defects

## Layout

- `app/` the application under test. READ-ONLY for you. Never edit it.
- `docs/requirements.md` the business rules, each with an id such as INV-4. Expected results come from there,
  never from what the screen shows.
- `src/pages/` page objects, `src/fixtures/test.ts` fixtures, `src/api/` API client and contract checks, `src/data/` users and factories
- `tests/e2e/` browser tests, `tests/api/` API tests, `tests/auth.setup.ts` data reset and sign in
- `specs/` test plans in Markdown, `.claude/` skills, subagents and hooks

## Rules for test code

- Import `test` and `expect` from `src/fixtures/test`, never from `@playwright/test` in a spec file.
- Locators: `getByRole`, `getByLabel`, `getByText`, then `getByTestId`. No CSS chains, no XPath.
- Locators and actions live in page objects. Assertions live in tests.
- Web-first assertions only (`await expect(locator).toBeVisible()`). Never `waitForTimeout`, never `networkidle`.
- Every test creates its own data with the factories and the `api` fixture, and must pass alone and in parallel.
- Tests write to the Acme company. The Umbrella company is read-only (stable counts). Globex is only for
  tenant isolation tests.
- Passwords come from `src/data/users.ts`. Never write a credential or a token in a test or in a prompt.
- One behaviour per test. The title says what the user gets, for example "an accountant cannot delete a customer".

## When a test fails

1. Read the error, the screenshot and `error-context.md` in `test-results/` (and the trace when there is one)
   before changing anything.
2. Decide: is the TEST wrong (locator, data, timing) or is the APPLICATION wrong?
3. Test wrong: make the smallest fix and run the test again.
4. Application wrong: stop. Do not touch the test. Tell the human what you observed and which rule it breaks.

IMPORTANT: never make a failing test pass by removing or loosening an assertion, by adding
`test.skip`, `test.fixme` or `test.fail`, by raising timeouts or by adding retries.
This also applies to the Playwright healer agent: its stock instructions allow `test.fixme()`, this project does not.
A failing test that shows a real defect is a success of the suite.

## Workflow

- Plan before code: for a new feature, write or update a plan in `specs/` and wait for the human to approve it.
- Keep changes small and show the diff. A human reviews every change before it is committed.
- Do not commit, push, update screenshot baselines or run `npm run contract:approve`. The human does that,
  after reviewing the change.
