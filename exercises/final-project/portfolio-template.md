# <Your name>: AI-assisted test automation portfolio

> A Playwright and TypeScript test framework for an invoicing application, with an AI-assisted workflow
> (Claude Code skills, subagents, hooks, Playwright MCP) in which a human approves every decision.

## In one minute

- **What:** <n> automated tests (API and browser) for InvoiceLab, a training application with planted defects
- **Stack:** Playwright, TypeScript, GitHub Actions, Claude Code, Model Context Protocol
- **My part:** the product management suite: strategy, plan, tests, pipeline, bug reports
- **Result:** <for example: 3 planted defects found and reported, 0 flaky tests in the last 7 nightly runs>

## What to look at first

| If you have | Open                                                     |
| ----------- | -------------------------------------------------------- |
| 2 minutes   | `docs/test-strategy.md`                                  |
| 5 minutes   | `specs/products.md` and `tests/api/products.api.spec.ts` |
| 10 minutes  | A pipeline run, its report, and `reports/bugs/`          |

## Decisions I can explain

1. **API first.** <Why the rules are tested at API level and the browser has few tests.>
2. **Independent tests.** <How each test creates its data, and what that made possible.>
3. **A failing test is never weakened.** <One example: the test, the defect, the bug report.>
4. **Where AI helps and where it does not.** <What the skills and subagents do. The four decisions I keep.>

## A failure I investigated

<One short story: the symptom, the evidence, test or application, what I did. Link the bug report.>

## Numbers

| Measure                           | Value |
| --------------------------------- | ----- |
| Tests (API / browser)             |       |
| Duration of the pull request gate |       |
| Browsers in the nightly run       |       |
| Flaky rate, last 7 nightly runs   |       |

## Honest limits

- <What is not tested, and why.>
- <What automated accessibility checks cannot see.>
- InvoiceLab is a training application with synthetic data. No real customer data is used anywhere.

## How to run it

See `README.md`.
