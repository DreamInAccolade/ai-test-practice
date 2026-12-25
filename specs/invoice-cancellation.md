# Test plan: cancelling an invoice

- Requirement: INV-5 in `docs/requirements.md`, cancellation part only: "A draft can be sent or cancelled. A sent
  invoice can be paid or cancelled. Paid and cancelled are final." Related rules used for expected results:
  INV-6 (only a draft is edited, only a draft is deleted), AUTH-3 (roles), AUTH-4 (tenant isolation).
- Author: QA engineer with Claude Code (qa-architect, `/test-plan`), reviewed by: (pending)
- Status: APPROVED

## Open questions

1. **Who may cancel?** INV-5 does not say. AUTH-3 lists the accountant's exceptions (deleting customers and
   invoices, managing products) and cancelling is not among them, so the plan expects that an accountant
   **can** cancel (scenario 2.4). Business to confirm that cancelling is not meant to be treated like deleting.
2. **What does "final" cover?** INV-5 speaks of the life cycle, so the plan reads it as "no further status change".
   That an invoice that is not a draft cannot be edited or deleted comes from INV-6, not from INV-5. The user's summary ("cannot be
   cancelled again or changed") matches INV-5 + INV-6 together. Confirm that no other change is allowed on a
   cancelled invoice either (for example notes).
3. **Cancelling a cancelled invoice: refused or a no-op?** "Final" suggests refused. The plan expects the same
   refusal as the other forbidden moves (409 problem, invoice unchanged). Business/developers to confirm that it
   should not succeed quietly as an idempotent call.
4. **Effect on amounts.** Does a cancelled invoice keep its lines, subtotal, tax and total as they were? Does it
   leave the outstanding amount of the dashboard (DASH-1)? Neither INV-5 nor DASH-1 says. The plan asserts only
   that the invoice number stays the same and that the cancellation does not change the amounts (no rule allows it). The dashboard
   effect is out of scope until answered.
5. **Overdue.** INV-7 marks only a _sent_ invoice as overdue, so a cancelled invoice past its due date should not
   be overdue. Already listed as out of scope in `specs/overdue-invoices.md`; no scenario here.
6. **Screen behaviour.** The requirement gives no confirmation step, no reason field and no message text for
   cancelling (compare CUS-4, which requires a confirmation for deleting a customer). The UI scenario therefore asserts
   only the status and the actions that are left, not a toast text. Confirm whether a confirmation is required.
7. **Requirement history.** INV-5 shows no sign of a recent edit, but the git history of
   `docs/requirements.md` was not checked during planning (no shell available to the planner). The reviewer should run
   `git log -p docs/requirements.md` and confirm that INV-5 is the version the business agreed. If it changed recently,
   stop and get business confirmation before any test is written against it.

## Acceptance criteria

| Id  | Criterion                                                                                          | Source       |
| --- | -------------------------------------------------------------------------------------------------- | ------------ |
| AC1 | A draft invoice can be cancelled. Its status becomes CANCELLED.                                    | INV-5        |
| AC2 | A sent invoice can be cancelled. Its status becomes CANCELLED.                                     | INV-5        |
| AC3 | A paid invoice cannot be cancelled. The refusal leaves it PAID.                                    | INV-5        |
| AC4 | A cancelled invoice is final: no status change (cancelled again included), no edit, no delete.     | INV-5, INV-6 |
| AC5 | Both roles of the company may cancel (to be confirmed, open question 1).                           | AUTH-3       |
| AC6 | Another company cannot cancel the invoice (answers "not found").                                   | AUTH-4       |
| AC7 | On the invoice page, the user sees that the invoice is cancelled and is offered no further action. | INV-5        |

## Already covered (do not repeat)

- AC6: `tests/api/authorization.api.spec.ts`, "a company cannot read, change or delete an invoice of another
  company" already sends `CANCELLED` from Globex and expects 404 and the invoice still DRAFT.
- A paid invoice refuses PAID to DRAFT, edit and delete: `tests/api/invoices.api.spec.ts`, "a paid invoice is
  final: no status change, no edit, no delete". It does **not** try PAID to CANCELLED (gap, scenario 2.2).
- `tests/api/contract.api.spec.ts` moves an invoice to CANCELLED, but only to check the response schema. It is not
  a test of the rule.
- Correction to `specs/invoice-lifecycle.md`: it says "any move from paid or cancelled" is covered at API level.
  No test makes any move from CANCELLED. Scenario 2.3 closes that gap.

## Scenarios

**Seed:** `tests/e2e/seed.spec.ts`

Data for every scenario, created by the test itself in the Acme company with the `api` fixture (admin) and the
factories: a new customer (`buildCustomer`) and an invoice of 1 x Consulting hour (`buildInvoice`, product
looked up by SKU `CONS-HOUR`), issue date today, due date in 30 days (far from any overdue rule). The status
the scenario needs is reached through `api.setInvoiceStatus`. No scenario depends on another.

### 1. What the user sees (browser)

#### 1.1 A user cancels a sent invoice from its page and is offered no further action

- Priority: P2 (impact: medium, a main workflow is misleading if the screen and the data disagree. Likelihood:
  medium, the button mechanics are shared with "Mark as sent" and "Mark as paid", already tested)
- Level: UI with API setup
- Type: positive
- Covers: AC2, AC7
- Data: customer and invoice as above, moved to SENT through the API.

**Steps:**

1. Open the detail page of the sent invoice. The status is Sent.
2. Click "Cancel invoice".

**Expected:**

- The status shows Cancelled.
- The actions "Mark as paid", "Cancel invoice", "Edit" and "Delete" are not offered (final, INV-5 and INV-6).
- The API returns the status CANCELLED for this invoice.

This is the only browser scenario. Accessibility and visual checks: none added here. The page layout does not
change, only the status label and the action buttons do.

### 2. The rule itself (API)

#### 2.1 A draft or a sent invoice can be cancelled

- Priority: P1 (impact: high, payment status. Likelihood: medium, a state machine with two entry points)
- Level: API
- Type: positive, data-driven over two starting states: DRAFT, SENT (one test per row)
- Covers: AC1, AC2
- Negative twins: 2.2, 2.3

**Steps:**

1. Create the invoice (row DRAFT) or create it and move it to SENT (row SENT).
2. PATCH `/api/invoices/{id}/status` with `CANCELLED`.

**Expected:**

- 200, status CANCELLED, paid date empty.
- A new GET returns status CANCELLED, the same invoice number, and the same subtotal, tax and total as before
  (see open question 4).

#### 2.2 A paid invoice cannot be cancelled

- Priority: P1 (impact: high, a paid invoice turned into a cancelled one corrupts revenue. Likelihood: medium)
- Level: API
- Type: negative (twin of 2.1)
- Covers: AC3

**Steps:**

1. Create the invoice, move it to SENT, then to PAID.
2. PATCH the status to `CANCELLED`.

**Expected:**

- 409 problem answer (`application/problem+json`), the same refusal as the other forbidden moves.
- A new GET still returns status PAID, with the paid date and the total unchanged.

#### 2.3 A cancelled invoice is final: no status change, no edit, no delete

- Priority: P1 (impact: high, a cancelled invoice that comes back to life or is paid. Likelihood: medium, never
  tested so far)
- Level: API
- Type: negative (twin of 2.1)
- Covers: AC4
- Data: one invoice cancelled from SENT (the riskier path, it has already been sent to the customer).

**Steps:**

1. Create the invoice, move it to SENT, then to CANCELLED.
2. PATCH the status to each of `DRAFT`, `SENT`, `PAID`, `CANCELLED` (one sub-step each, with `expect.soft` or a
   loop that names the target in the message).
3. PUT a changed body (quantity 99).
4. DELETE the invoice as admin.

**Expected:**

- Every call answers 409 with a problem body (open question 3 for the CANCELLED to CANCELLED case).
- A final GET returns status CANCELLED and the original total: the refusals changed nothing.

Note on "one behaviour per test": the behaviour is "a cancelled invoice refuses every change", the same shape
as the existing paid-invoice test, which keeps the suite small.

#### 2.4 An accountant can cancel a sent invoice

- Priority: P2 (impact: high, permissions. Likelihood: low, AUTH-3 grants it by default and the role checks
  already have tests)
- Level: API
- Type: positive (role)
- Covers: AC5
- Data: customer and invoice created by the admin `api` fixture, moved to SENT. The cancel is sent with
  `apiAs('accountant')`.
- Blocked by open question 1: if the business decides that only an admin cancels, this scenario becomes
  "an accountant cannot cancel an invoice" (403, status unchanged) and goes to P1.

**Expected:**

- 200, status CANCELLED.

## Traceability

| Criterion | Scenarios                                              |
| --------- | ------------------------------------------------------ |
| AC1       | 2.1 (row DRAFT)                                        |
| AC2       | 2.1 (row SENT), 1.1                                    |
| AC3       | 2.2                                                    |
| AC4       | 2.3                                                    |
| AC5       | 2.4 (pending open question 1)                          |
| AC6       | already covered: `tests/api/authorization.api.spec.ts` |
| AC7       | 1.1                                                    |

Count: P1 = 3 (2.1, 2.2, 2.3), P2 = 2 (1.1, 2.4), P3 = 0. Every P1 positive (2.1) has its negative twins (2.2, 2.3).

## Where the tests go and what the framework already has

- API scenarios 2.1 to 2.3: `tests/api/invoices.api.spec.ts`, describe "status life cycle" (its `beforeEach`
  already creates the draft). Scenario 2.4: `tests/api/authorization.api.spec.ts`, describe "roles".
- UI scenario 1.1: `tests/e2e/invoices/invoice-workflow.spec.ts`, describe "with a draft invoice created through
  the API".
- Existing and sufficient: `ApiClient.setInvoiceStatus`, `getInvoice`, raw `patch`/`put`/`delete`,
  `expectProblem`, `apiAs('accountant')`; `InvoiceDetailPage.status` and `InvoiceDetailPage.action('Cancel invoice' | ...)`;
  `buildCustomer`, `buildInvoice`.

## Prerequisites

- None blocking.
- Optional, nice to have: a small helper such as `createInvoiceIn(status)` in the API client or the factories, since
  2.1 to 2.4 and 1.1 all build "an invoice in status X". Only if the reviewer agrees. The tests can be written
  without it.

## Out of scope

- Tenant isolation of cancelling (AC6): already automated, see above.
- Effect of a cancellation on the dashboard (outstanding amount, revenue, counts): open question 4. Also, Acme
  counts change in parallel runs, so it would need the stable company and a separate plan.
- A cancelled invoice past its due date is not overdue: out of scope in `specs/overdue-invoices.md`, same here.
- Cancelling a draft from the screen, the invoice list filter "Cancelled": same component and mechanics as the
  tested paths. Left for exploratory testing to keep the plan small.
- The other parts of INV-5 (draft to sent, sent to paid, draft to paid refused): already covered in
  `tests/api/invoices.api.spec.ts` and `tests/e2e/invoices/invoice-workflow.spec.ts`.
