# Test plan: cancel an invoice

- Requirement: INV-5 in `docs/requirements.md`: "A draft can be sent or cancelled. A sent invoice can be paid
  or cancelled. Paid and cancelled are final." With INV-6: only a draft can be edited or deleted.
- Author: QA engineer with Claude Code (qa-architect, `/test-plan`), reviewed by: a human, before any test was written
- Status: APPROVED

## Open questions

- Cancelling is final, and the screen asks for no confirmation. Deleting a customer does ask. Is that intended?
  Question for the product owner. Not a defect: no rule asks for a confirmation.
- Does a cancelled invoice still count in the outstanding amount of the dashboard? DASH-1 does not say.
  Not tested until the rule is written.

## Acceptance criteria

| Id  | Criterion                                                                       |
| --- | ------------------------------------------------------------------------------- |
| AC1 | A draft can be cancelled.                                                       |
| AC2 | A sent invoice can be cancelled.                                                |
| AC3 | A paid invoice cannot be cancelled.                                             |
| AC4 | A cancelled invoice is final: no status change, no edit, no delete.             |
| AC5 | On screen, a cancelled invoice shows the status Cancelled and offers no action. |

## Scenarios

**Seed:** `tests/e2e/seed.spec.ts`

Data for every scenario: a new customer and a draft invoice of 1 x Consulting hour (120.00, 20%), created
through the API. Total 144.00.

### 1. The rule (API)

#### 1.1 A draft and a sent invoice can be cancelled

- Priority: P1 (impact: high, payment status. Likelihood: medium)
- Level: API
- Type: positive
- Covers: AC1, AC2

**Expected:**

- PATCH status CANCELLED answers 200 with the status CANCELLED, no paid date, and the same total.

#### 1.2 A cancelled invoice is final

- Priority: P1 (impact: high, a cancelled invoice that comes back to life is a money defect)
- Level: API
- Type: negative
- Covers: AC4

**Expected:**

- A move to DRAFT, SENT or PAID answers 409 with "An invoice cannot go from CANCELLED to <status>."
- PUT and DELETE answer 409.
- Afterwards the invoice still has the status CANCELLED and the same total.

#### 1.3 A paid invoice cannot be cancelled

- Priority: P1
- Level: API
- Type: negative
- Covers: AC3
- Already automated: `tests/api/invoices.api.spec.ts`, "a paid invoice is final: no status change, no edit, no delete"

### 2. What the user sees (UI)

#### 2.1 Cancelling a sent invoice makes it final on screen

- Priority: P2 (impact: medium, likelihood: low. The buttons follow the status)
- Level: UI with API setup
- Type: positive
- Covers: AC2, AC5

**Steps:**

1. Send the invoice through the API and open its page.
2. Click "Cancel invoice".
3. Open the invoice list, search the number and filter by the status Cancelled.

**Expected:**

- The status is Cancelled and a message says "Invoice <number> is now cancelled".
- No action is offered any more: Edit, Mark as sent, Mark as paid, Cancel invoice and Delete are gone.
- The total is still €144.00, and the API returns the status CANCELLED.
- The list shows the invoice with the status Cancelled.

## Traceability

| Criterion | Scenarios           |
| --------- | ------------------- |
| AC1       | 1.1                 |
| AC2       | 1.1, 2.1            |
| AC3       | 1.3 (existing test) |
| AC4       | 1.2                 |
| AC5       | 2.1                 |

## Out of scope

- Cancelling a draft from the screen: same button and same code path as 2.1, the rule is proven by 1.1.
- Roles: an accountant may cancel (AUTH-3 only restricts deleting). Covered by the role tests of the API.
