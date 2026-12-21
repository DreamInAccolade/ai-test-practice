# Final project: product management

Your portfolio piece. You test a feature of InvoiceLab that the course never touched: the **Products** page
and the `/api/products` endpoints. The rules are PROD-1 to PROD-5 (and AUTH-3) in `docs/requirements.md`.

You work the way the course taught: a strategy first, a plan you approve, tests written with your skills and
subagents, an independent review, a pipeline, and a decision at the end that is yours.

## Deliverables

| #   | File                                                                                               | Lecture |
| --- | -------------------------------------------------------------------------------------------------- | ------- |
| 1   | `docs/test-strategy.md` (from `test-strategy-template.md`)                                         | 10.1    |
| 2   | `specs/products.md`, status APPROVED                                                               | 10.2    |
| 3   | `tests/api/products.api.spec.ts`                                                                   | 10.2    |
| 4   | `src/pages/products.page.ts` and `tests/e2e/products/products.spec.ts`                             | 10.2    |
| 5   | `reports/review-products.md`: the reviewer's answer, saved by you, with your reply to each finding | 10.2    |
| 6   | A green pull request, then a full run on main                                                      | 10.3    |
| 7   | `reports/bugs/*.md` for each defect of the bug hunt, and `reports/quality-<date>.md`               | 10.3    |
| 8   | `PORTFOLIO.md` (from `portfolio-template.md`)                                                      | 10.4    |

## Rules of the project

- Expected results come from `docs/requirements.md`. If a rule is silent, write an open question. Do not guess.
- You approve the plan before any test exists.
- Tests write to the Acme company. The other company (Globex) is used only to prove isolation between
  companies. Exact counts only on the stable company (12 products), which no test changes.
- A failing test is never weakened. An application defect becomes a bug report.
- You read every diff. You commit and push, not the agent.
- `main` is protected (lecture 8.4): the bug reports, the quality report and `PORTFOLIO.md` reach it through a
  pull request too.
- Downloaded pipeline results go to `artifacts/` (ignored by Git): traces can hold session tokens.

## The bug hunt (lecture 10.3)

When your suite is green, ask someone to switch on three defects without telling you which
(`npm run lab -- on <NAME>`, the eleven names are in `npm run lab -- status`), or draw three names yourself
without looking.

Run the suite, let the `failure-diagnosis-agent` classify each failure, and keep one bug report per cause.
Then `npm run lab -- off`. Two defects give no red test in the api and chromium projects: `SLOW_DASHBOARD`
(on purpose, lecture 7.1) and `UI_VISUAL` (the visual tests run in their own project, with your own baselines).

## Reference solution

The branch `portfolio-solution` holds one possible solution: 22 API tests and 5 browser tests (3 of them
tagged `@smoke`, so they run in the pull request gate), 137 tests passing in the api and chromium projects. Look at it after you finished, not before. Yours may be different
and still be right: compare the risks you covered, not the code.

## Optional, for a stronger portfolio

- `/accessibility-audit products` and a visual check of the products page (baselines are per operating system)
- The same pipeline on GitLab (`.gitlab-ci.yml`)
- One improvement of a skill or a hook, with the reason in `PORTFOLIO.md`
