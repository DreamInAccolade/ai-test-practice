# Test strategy: product management

One page. Written before the plan, read by people who do not read test code.

## 1. What we protect

Products give every invoice line its price and its tax rate. A wrong price, a wrong rate or a withdrawn product
ends up on the invoices our customers send.

## 2. Risks

| #   | Risk (what could go wrong)                                         | Impact | Likelihood | Priority |
| --- | ------------------------------------------------------------------ | ------ | ---------- | -------- |
| R1  | An invalid price, tax rate or SKU is saved (PROD-1)                | High   | High       | P1       |
| R2  | Two products of one company share a SKU (PROD-2)                   | Medium | Medium     | P2       |
| R3  | An accountant creates, edits or deletes a product (PROD-3, AUTH-3) | High   | Medium     | P1       |
| R4  | An inactive product is offered on a new invoice (PROD-5)           | Medium | Medium     | P2       |

Impact and likelihood: high, medium or low. Priority from `.claude/skills/test-plan/risk-matrix.md`.

## 3. Levels: where each risk is tested

| Risk | API tests                     | Browser tests                    | Accessibility | Visual | Manual or exploratory |
| ---- | ----------------------------- | -------------------------------- | ------------- | ------ | --------------------- |
| R1   | Every limit, nothing saved    | One message per field            |               |        |                       |
| R2   | Same SKU twice, other company |                                  |               |        |                       |
| R3   | Each role, each action        | Accountant sees no actions       |               |        |                       |
| R4   |                               | Inactive product not in the list |               |        |                       |

Rule of the course: the cheapest level that proves it. API first, the browser for what the user must see.

## 4. Data and environments

- Tests write to Acme Trading only. Globex is read, to prove that another company's products stay invisible.
- Each test creates its own product through the API, with a unique SKU. Users and companies come from the seed.
- P1 runs locally and on every pull request (smoke). Everything runs nightly, in three browsers.

## 5. Use of AI, and its limits

| Task                         | Who does it (skill, subagent, human)           | Human check                                    |
| ---------------------------- | ---------------------------------------------- | ---------------------------------------------- |
| Plan                         | qa-architect, with /test-plan                  | I answer the open questions, set APPROVED      |
| Test code                    | api-testing-engineer, test-automation-engineer | I read every diff; the hooks run each file     |
| Review                       | test-quality-reviewer                          | I accept or refuse each finding, with a reason |
| Failure diagnosis            | failure-diagnosis-agent                        | I reproduce the failure by hand                |
| Bug filing, release decision | Human only                                     | Me                                             |

## 6. Out of scope, and why

- Delete on screen: AUTH-3 lets an admin delete a product, the screen has no delete. Question for the product owner.
- Letter case in the product search: PROD-4 says nothing, while CUS-3 does. Question for the product owner.

## 7. Exit criteria

The numbers that must hold before a release: see `.claude/skills/ci-quality-check/release-criteria.md`.
