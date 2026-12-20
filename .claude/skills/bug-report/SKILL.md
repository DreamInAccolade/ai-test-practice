---
name: bug-report
description: Turn a test failure into a structured bug report with reproduction steps, expected and actual behaviour and evidence, ready for Jira or GitHub. Use when a failing test shows a defect in the application. Never files the report without approval.
argument-hint: '[failing test file or title]'
allowed-tools: Read Grep Glob Write Bash(npx playwright test *) Bash(npm run lab -- status)
---

# Bug report from a failing test

Failure to report: $ARGUMENTS

## Steps

1. Confirm that it is an application defect, not a test defect: run the failing test alone 3 times
   (`npx playwright test <target> --repeat-each=3 --trace=retain-on-failure --reporter=line`). A defect fails the same way each time.
   If it is flaky or the test is wrong, stop and say so. Use `/fix-flaky-tests` instead.
2. Collect the evidence from `test-results/<test folder>/`: the error message, `error-context.md`, the screenshot and the trace file path.
3. Find the smallest reproduction a person can follow by hand, or the smallest API call (method, path, body, answer). Remove every step that is not needed.
4. State expected against actual, and name the source of "expected": the requirement, the plan in `specs/`, or the API contract.
5. Rate severity (impact on the user) and priority (how soon) separately, with one sentence of reasoning each.
6. Check for a duplicate in `reports/bugs/`.
7. Write the report to `reports/bugs/<short-name>.md` with [template.md](template.md). Show it to the human.

## Filing

You only write the file. You do not create a Jira or GitHub issue, send a message or call any tracker,
even if a tool for it is available, until the human has read the report and said to file it.

## Example

`/bug-report tests/api/invoices.api.spec.ts "tax of 1 x BOOK-GUIDE"`

## Check your work

- Someone who never saw the test can reproduce the defect from the report alone.
- The title says what is wrong and where, in under 12 words. Not "test fails".
- Facts and guesses are separate: "Suspected cause" is labelled as a guess.

## Restrictions

- No tokens, passwords or session files in the report. Mask them in any request you quote.
- Do not propose or apply a change to `app/`. Describe the behaviour, the developers fix it.
- The failing test stays as it is. It is the proof, and it will confirm the fix.

## Troubleshooting

- No trace in `test-results/`: rerun with `--trace=on`.
- Expected behaviour is not written anywhere: report it as a question for the product owner, not as a defect.
