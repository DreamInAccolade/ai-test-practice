---
name: review-tests
description: Review Playwright test code for weak or missing assertions, unreliable locators, duplication, isolation problems and coverage gaps. Use after tests were written or generated, before they are committed.
argument-hint: '[files or folder to review, default: changed files]'
allowed-tools: Read Grep Glob Bash(git diff *) Bash(git status *) Bash(npx playwright test --list) Bash(npx playwright test --list *) Bash(npm run lint)
disallowed-tools: Edit Write NotebookEdit
---

# Review tests

Review: $ARGUMENTS

If nothing was given, review the changed test files.

Not committed yet:

!`git status --short -- tests src`

If that list is empty, the work may already be committed: run `git diff --name-only main...HEAD -- tests src`
yourself and review those files.

## Steps

1. Read each file completely, plus the plan it names in its `// spec:` comment, if any.
2. Check every test against [checklist.md](checklist.md). Quote the line for each finding.
3. Compare the tests with the plan: list scenarios of the plan that have no test, and tests that match no scenario.
4. Run `npm run lint` and include what it reports.
5. Write the review in the format below. You do not change any file: this skill is read-only.

## Output

```
## Verdict: APPROVE | REQUEST CHANGES | REJECT

### Blocking (must fix)
- file:line  problem  why it matters  suggested fix

### Should fix
- ...

### Coverage
- Plan scenarios without a test: ...
- Assertions per test: lowest is <n> in "<title>"

### What is good
- ...
```

REJECT means the change weakens the suite: removed assertions, added skips, loosened matchers or thresholds.

## Example

`/review-tests tests/e2e/invoices/`

## Check your work

- Every finding has a file, a line and a concrete fix.
- You looked for what is MISSING (no negative case, no check of saved data), not only for what is wrong.

## Restrictions

- Read-only. Do not edit, do not run the tests with side effects, do not approve your own generated code without listing its weaknesses.

## Troubleshooting

- The diff is empty: ask which files to review.
- A test looks fine but you cannot tell what it proves: that is a finding ("title and assertions do not state the expected behaviour").
