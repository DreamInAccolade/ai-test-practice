---
name: fix-flaky-tests
description: Diagnose a flaky or intermittently failing Playwright test from its trace and repeated runs, find the root cause (synchronization, isolation, data) and propose the smallest fix. Use when a test passes sometimes and fails sometimes.
argument-hint: '[test file or title]'
allowed-tools: Read Grep Glob Bash(npx playwright test *) Bash(npx playwright show-trace *) Bash(npm run lab -- status)
---

# Diagnose and fix a flaky test

Target: $ARGUMENTS

A flaky test is a bug report with a missing title. First find out whose bug it is.

## Steps

1. Reproduce and measure. Run the target alone, many times, with traces:
   `npx playwright test <target> --project=chromium --repeat-each=10 --trace=retain-on-failure --reporter=line`
   (use `--project=api` for a file under `tests/api/`).
   Record how many runs failed. Then run it once with the whole file and once with `--workers=4` to see whether it only fails in company.
2. Read the evidence of a FAILED run: the error, the `error-context.md` file and the trace in `test-results/`. Note the last action and what the page showed.
3. Classify the cause with [causes.md](causes.md). State it in one sentence, with the evidence.
4. Decide whose defect it is:
   - the TEST (it guesses timing, shares data, reads too early): fix the test, smallest change possible
   - the APPLICATION (a race, a wrong answer under load, a slow endpoint beyond its limit): do NOT change the test. Stop and run `/bug-report`.
5. Apply the fix. Never by adding a sleep, a retry, a longer timeout, `.first()`, or by deleting the assertion that fails.
6. Prove it: `--repeat-each=20` on the target must pass 20 of 20, and the rest of the file must still pass.
7. Report: failure rate before, root cause, evidence, the diff, failure rate after.

## Output

A short diagnosis report and, only when the test was at fault, a minimal diff.

## Example

`/fix-flaky-tests tests/e2e/dashboard/dashboard.spec.ts`

## Check your work

- The same assertions exist before and after your change. If one changed, explain why the old one was wrong.
- 20 of 20 passes after the fix, not 19.

## Restrictions

- Never hide a genuine application bug. Never edit `app/`. Never raise retries in `playwright.config.ts`.
- If you cannot reproduce a failure in 30 runs, say so and list what you ruled out. Do not "fix" on a guess.

## Troubleshooting

- It only fails in CI: compare workers, CPU and data. Ask for the trace artifact of the failed CI run.
- It only fails with other tests: suspect shared data or state left behind, see the family "Shared data" and "Order" in causes.md.
