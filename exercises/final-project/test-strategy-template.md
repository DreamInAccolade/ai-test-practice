# Test strategy: <feature>

One page. Written before the plan, read by people who do not read test code.

## 1. What we protect

<The feature in two sentences, and what goes wrong for the business if it breaks.>

## 2. Risks

| #   | Risk (what could go wrong) | Impact | Likelihood | Priority |
| --- | -------------------------- | ------ | ---------- | -------- |
| R1  |                            |        |            |          |

Impact and likelihood: high, medium or low. Priority from `.claude/skills/test-plan/risk-matrix.md`.

## 3. Levels: where each risk is tested

| Risk | API tests | Browser tests | Accessibility | Visual | Manual or exploratory |
| ---- | --------- | ------------- | ------------- | ------ | --------------------- |
| R1   |           |               |               |        |                       |

Rule of the course: the cheapest level that proves it. API first, the browser for what the user must see.

## 4. Data and environments

- Which company the tests write to, which one they only read
- What is created per test, what comes from the seed
- Where the suite runs: locally, on a pull request, nightly

## 5. Use of AI, and its limits

| Task                         | Who does it (skill, subagent, human) | Human check |
| ---------------------------- | ------------------------------------ | ----------- |
| Plan                         |                                      |             |
| Test code                    |                                      |             |
| Review                       |                                      |             |
| Failure diagnosis            |                                      |             |
| Bug filing, release decision | Human only                           |             |

## 6. Out of scope, and why

-

## 7. Exit criteria

The numbers that must hold before a release: see `.claude/skills/ci-quality-check/release-criteria.md`.
