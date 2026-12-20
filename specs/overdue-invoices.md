# Test plan: overdue invoices

- Requirement: INV-7 in `docs/requirements.md`: "A sent invoice whose due date has passed is shown as overdue."
- Author: QA engineer with Claude Code (qa-architect, `/test-plan`), reviewed by: a human, before any test was written
- Status: APPROVED

## Open questions

- Is an invoice due today overdue? INV-7 says "has passed", so the plan assumes no. The product owner confirmed.
- "Today" is the date of the server. A test that sets the due date to yesterday or today depends on the clock
  and the time zone of the machine that runs the application. The boundary stays out of the automated suite
  until the application offers a clock that tests can set (question for the developers).

## Acceptance criteria

| Id  | Criterion                                                                                |
| --- | ---------------------------------------------------------------------------------------- |
| AC1 | A sent invoice with a due date in the past shows "Overdue", in the list and on its page. |
| AC2 | A draft, a paid or a cancelled invoice is never overdue, whatever its due date.          |
| AC3 | A sent invoice with a due date in the future is not overdue.                             |
| AC4 | The dashboard counts the overdue invoices of the company (DASH-1).                       |

## Scenarios

**Seed:** `tests/e2e/seed.spec.ts`

Data for every scenario: a new customer and an invoice of 1 x Consulting hour, created through the API with
an issue date 40 days ago and a due date 10 days ago (far from the boundary on purpose).

### 1. What the user sees

#### 1.1 A sent invoice past its due date is marked Overdue in the list and on its page

- Priority: P2 (impact: medium, a misleading status. Likelihood: medium, a date comparison)
- Level: UI with API setup
- Type: positive
- Covers: AC1

**Steps:**

1. Send the invoice through the API.
2. Open the invoice list and search for the invoice number.
3. Open the invoice.

**Expected:**

- The row shows the status Sent and the badge Overdue.
- The detail page shows the status Sent and the badge Overdue.

#### 1.2 Paying an overdue invoice removes the Overdue mark

- Priority: P2 (impact: medium, a paid invoice shown as late damages trust. Likelihood: medium)
- Level: UI with API setup
- Type: negative
- Covers: AC2

**Steps:**

1. Send the invoice through the API and open its page. The badge Overdue is shown.
2. Click "Mark as paid".

**Expected:**

- The status is Paid and the badge Overdue is gone.
- The API returns the status PAID and overdue false for this invoice.
- In the list, the row of this invoice shows Paid and no Overdue badge.

### 2. The rule itself (API)

#### 2.1 A draft past its due date is not overdue, a sent one is

- Priority: P1 (the rule behind every screen)
- Level: API
- Type: positive and negative
- Covers: AC1, AC2
- Already automated: `tests/api/invoices.api.spec.ts`, "a sent invoice past its due date is reported as overdue"

## Traceability

| Criterion | Scenarios                                                         |
| --------- | ----------------------------------------------------------------- |
| AC1       | 1.1, 2.1                                                          |
| AC2       | 1.2, 2.1 (draft and paid. Cancelled: not automated, see below)    |
| AC3       | every other invoice test creates invoices due in 30 days: no test |
| AC4       | not automated, see below                                          |

## Out of scope

- The boundary "due today" and "due yesterday": depends on the server clock (see Open questions).
- The dashboard counter (AC4) on the Acme company: other tests create invoices at the same time, so an exact
  count cannot be asserted. The dashboard tests read the stable company.
- A cancelled overdue invoice: same code path as paid, low risk, left for exploratory testing.
