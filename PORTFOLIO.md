# AI-assisted test automation portfolio

> A Playwright and TypeScript test framework for an invoicing application, with an AI-assisted workflow
> (Claude Code skills, subagents, hooks, Playwright MCP) in which a human approves every decision.

## In one minute

- **What:** 157 automated tests (104 API, 53 browser) for InvoiceLab, a training application with planted defects
- **Stack:** Playwright, TypeScript, GitHub Actions, Claude Code, Model Context Protocol
- **My part:** the product management suite: strategy, plan, tests, pipeline, bug reports
- **Result:** 3 planted defects found in a blind hunt and reported, 0 flaky tests in the last full run on main (263 tests, 3 browsers)

## What to look at first

| If you have | Open                                                               |
| ----------- | ------------------------------------------------------------------ |
| 2 minutes   | `docs/test-strategy.md`                                            |
| 5 minutes   | `specs/product-management.md` and `tests/api/products.api.spec.ts` |
| 10 minutes  | A pipeline run on `main`, its report, and `reports/bugs/`          |

## Decisions I can explain

1. **API first.** The product rules (prices, tax rates, SKUs, roles) are tested at API level: every limit, in
   seconds. The browser tests check only what a user must see: one message per field, no actions for an accountant.
2. **Independent tests.** Each test creates its own product through the API with a unique SKU, and reads the seed
   for users and companies. That is what lets the suite run in parallel, in any order, in three browsers.
3. **A failing test is never weakened.** In the bug hunt, a tenant isolation test went red. The test stayed as it
   was. The defect went into `reports/bugs/tenant-leak-invoice-read.md`, with the request and the rule (AUTH-4).
4. **Where AI helps and where it does not.** Skills hold the method, subagents write plans, tests and reviews
   within their limits, and a hook asks me before an edit weakens a test. I keep four decisions: the open questions
   of a plan, accepting or refusing review findings, filing a bug, and the release.

## A failure I investigated

After an update of the application, four tests failed. The failure-diagnosis agent grouped them by cause: one
cause per defect, three in all. I reproduced each one by hand. The most serious: a user of one company could read
another company's invoice by its id (`200 OK` where the rule says `404`). Application, not test: the same test
passes against the healthy build. Report: `reports/bugs/tenant-leak-invoice-read.md`.

## Numbers

| Measure                           | Value                                                    |
| --------------------------------- | -------------------------------------------------------- |
| Tests (API / browser)             | 104 / 53                                                 |
| Duration of the pull request gate | about 3 minutes (2 min 30 s and 2 min 44 s, last two)    |
| Browsers in the nightly run       | 3 (Chromium, Firefox, WebKit)                            |
| Flaky rate, last 7 nightly runs   | not measured yet; 0 flaky in the last full run on `main` |

## Honest limits

- No load or security testing. Deleting a product on screen and letter case in the product search are not
  tested: the requirements don't say, and the questions are open with the product owner.
- Automated accessibility checks (axe) see missing labels and contrast, not whether a screen makes sense with a
  screen reader. That needs a person.
- InvoiceLab is a training application with synthetic data. No real customer data is used anywhere.

## How to run it

See `README.md`.
