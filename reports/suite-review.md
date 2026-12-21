# Weekly suite review

Fifteen minutes, once a week. The numbers come from the pipeline, not from memory:
open the last runs on the Actions page, read the summary of each run, or run
`npm run ci:summary -- <file>` on a JUnit file of the artifacts (`junit/<name>.xml`).

Week of: <date> Reviewed by: <name>

## 1. The numbers of the week

| Run (date, branch) | Total | Passed | Failed | Flaky | Skipped | Duration |
| ------------------ | ----- | ------ | ------ | ----- | ------- | -------- |
|                    |       |        |        |       |         |          |
|                    |       |        |        |       |         |          |
|                    |       |        |        |       |         |          |

Flaky rate of the week: <flaky / total, in percent>

## 2. Flaky tests

A flaky test is a risk, not a pass. Each one gets a family, an owner and a date.
Families (lecture 7.1): timing, shared data, order, environment.

| Test | Family | Owner | Fix before |
| ---- | ------ | ----- | ---------- |
|      |        |       |            |

## 3. Slowest tests

List the five slowest tests of the last run, then take ONE decision
(keep, speed up, move to the API level, split).

| Test | Time | Decision |
| ---- | ---- | -------- |
|      |      |          |

## 4. Skipped tests

Every skipped test has a written reason and a date, or it is removed.

| Test | Reason | Since | Keep or remove |
| ---- | ------ | ----- | -------------- |
|      |        |       |                |

## Decisions of this review

-
