---
name: ci-quality-check
description: Analyse the results of a CI test run (JUnit, JSON or HTML report artifacts), list failed and flaky tests, compare with the release criteria and recommend whether the release can proceed. Use after a pipeline run or before a release decision.
argument-hint: '[a junit.xml file, or a folder of downloaded pipeline artifacts]'
allowed-tools: Read Grep Glob Write Bash(node scripts/summarize-junit.mjs *)
---

# CI quality check

Results to analyse: $ARGUMENTS

## Steps

1. Summarise the run with the script (it reads the JUnit file, no guessing):
   `node scripts/summarize-junit.mjs <path to junit.xml>`
   Default path: `test-results/junit.xml` (a local run with `CI` set). The pipeline writes `junit/<name>.xml`
   in each artifact. If you were given a folder (downloaded pipeline artifacts),
   find every `*.xml` under it and run the script once per file: one file per test run (api, smoke, each browser).
2. For each FAILED test, read its error. Group failures that share a cause.
3. For each FLAKY test (failed, then passed on retry), note it. A flaky test is a risk, not a pass.
4. Compare the numbers with [release-criteria.md](release-criteria.md), one criterion per line: met or not met, with the number.
5. Give the recommendation: GO, GO WITH CONDITIONS or NO GO. It follows from the criteria. You do not bend a criterion.
6. Write the report to `reports/quality-<date>.md` and show the summary.

## Output

```
## Recommendation: GO | GO WITH CONDITIONS | NO GO
| Criterion | Target | Actual | Met |
## Failed tests (grouped by cause)
## Flaky tests
## Risks and what was not tested
## Next actions (owner suggested)
```

## Example

`/ci-quality-check artifacts/run-482`

## Check your work

- Every number in the report comes from the script output or the result files. No estimate.
- "What was not tested" is filled in: skipped tests, projects that did not run, missing browsers.

## Restrictions

- You recommend. A human decides the release. Say so in the report.
- Never recommend GO because failures "look unrelated" without evidence for each one.
- Do not rerun failed jobs to get a green result. A rerun that passes is a flaky test to report.

## Troubleshooting

- No junit.xml: the JUnit reporter only runs when `CI` is set. Ask for the artifact of the pipeline run.
- Retries hide failures: the script counts a test that needed a retry as flaky, check its output.
