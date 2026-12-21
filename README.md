# AI Test Automation 2027: Playwright, Claude Code & MCP

> **Checkpoint `section-9-4-end`**: the repository as it is at the end of lecture 9.4. Files that later lectures add are not
> here yet, so some folders in the table below may be missing. The complete code is on `main` (tag `final`).
> Back to the latest version: `git switch main`.

The complete code of the course: the InvoiceLab training application, a professional Playwright test
framework, and the Claude Code skills, subagents and hooks that turn it into an AI-assisted QA workflow.

## What is inside

| Folder               | Content                                                                      |
| -------------------- | ---------------------------------------------------------------------------- |
| `app/`               | InvoiceLab: Spring Boot API, Angular front end, PostgreSQL, Docker Compose   |
| `src/`               | Page objects, fixtures, typed API client, contract checks, data factories    |
| `tests/e2e/`         | Browser tests: login, customers, invoices, dashboard, accessibility, visual  |
| `tests/api/`         | API tests: CRUD, validation, roles, tenant isolation, OpenAPI contract       |
| `docs/`              | `requirements.md`: the business rules the tests are written against          |
| `specs/`             | Test plans in Markdown                                                       |
| `exercises/`         | The flaky test of lecture 7.1 and the final project brief with its templates |
| `.claude/skills/`    | 10 skills: `/test-plan`, `/generate-e2e`, `/review-tests`, `/bug-report` ... |
| `.claude/agents/`    | 5 QA subagents and the 3 Playwright agents (planner, generator, healer)      |
| `.claude/hooks/`     | Quality gate, application protection, assertion guard, run summary           |
| `.github/workflows/` | GitHub Actions pipeline. `.gitlab-ci.yml` is the GitLab version              |

## Requirements

- Node.js 22 or newer, Docker Desktop (or Docker Engine with Compose), Git
- Claude Code for sections 5, 6, 9 and 10 (needs a paid Claude plan or API credits)

## Quick start

```bash
npm ci
npx playwright install            # browsers (add --with-deps on Linux)
npm run app:up                    # builds and starts InvoiceLab, first run takes a few minutes
npx playwright test               # the whole suite
npx playwright show-report
```

InvoiceLab runs at http://localhost:4200 and its API documentation at http://localhost:4200/swagger-ui.html

## Demo accounts

All accounts are synthetic and use the password `Invoice!Lab1`.

| Email                      | Role       | Company         | Used for                              |
| -------------------------- | ---------- | --------------- | ------------------------------------- |
| `admin@acme.test`          | Admin      | Acme Trading    | Sandbox: tests create and change data |
| `accountant@acme.test`     | Accountant | Acme Trading    | Role tests                            |
| `accountant@umbrella.test` | Accountant | Umbrella Retail | Stable data: tests only read it       |
| `admin@umbrella.test`      | Admin      | Umbrella Retail | Stable data                           |
| `admin@globex.test`        | Admin      | Globex Services | Tenant isolation tests                |

## Planted defects

InvoiceLab is healthy by default. Eleven controlled defects can be switched on for the exercises:

```bash
npm run lab -- status                 # list the defects and their state
npm run lab -- on TOTAL_ROUNDING      # switch one on (reload the page for UI defects)
npm run lab -- off                    # healthy again
npm run lab -- reset                  # reload the seed data
```

| Defect               | Layer | What goes wrong                                            |
| -------------------- | ----- | ---------------------------------------------------------- |
| `TOTAL_ROUNDING`     | API   | Tax is truncated instead of rounded: totals one cent short |
| `TENANT_LEAK`        | API   | A company can read an invoice of another company           |
| `ROLE_DELETE`        | API   | An accountant can delete a customer                        |
| `PAGINATION_OVERLAP` | API   | Pages overlap: a customer shows on two pages               |
| `NEGATIVE_QUANTITY`  | API   | Invoice lines accept zero and negative quantities          |
| `PAID_EDITABLE`      | API   | A paid invoice can be changed                              |
| `SEARCH_CASE`        | API   | Customer search is case sensitive                          |
| `SLOW_DASHBOARD`     | API   | The dashboard answers after 1.5 to 4 seconds               |
| `UI_A11Y`            | UI    | A form field loses its label, a button loses its contrast  |
| `UI_VISUAL`          | UI    | Dashboard cards shift                                      |
| `UI_LOGOUT`          | UI    | Sign out keeps the session                                 |

The lab endpoints (`/api/_lab/*`) are open on purpose. This is a training application: never copy that into a real product.

## Useful commands

```bash
npx playwright test --project=api                 # API tests only, no browser
npx playwright test --project=chromium --grep @smoke
npm run test:a11y                                 # accessibility checks
npm run test:visual                               # screenshot comparison (create baselines first, see the spec)
npx playwright test --ui                          # UI mode
npm run lint && npm run typecheck
```

## Working with Claude Code

Open the folder with `claude`. `CLAUDE.md` gives Claude the rules of this framework, `.mcp.json` connects the
Playwright MCP servers, and the hooks in `.claude/settings.json` format, lint, type check and run the changed tests
after every edit. They also stop any edit of `app/` and ask you before an edit that weakens a test or changes what it expects.
Claude Code asks you to trust the folder the first time: project hooks and MCP servers only run in a trusted folder.

In UI mode (`npx playwright test --ui`) the `setup` project does not run by default. If the tests land on the login
page, enable `setup` in the project filter, run `auth.setup.ts` once, and disable it again.

Something does not work? See [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

AI tools cost money: Claude Code needs a paid plan or API credits. Everything in sections 1 to 4, 7 and 8 works without it.

## Versions

Checked on 20 December 2026: Playwright 1.66, TypeScript 6.0, Node.js 22, Angular 22, Spring Boot 4.2, Java 21,
PostgreSQL 17, Claude Code 2.1. See `CHANGELOG.md`.
