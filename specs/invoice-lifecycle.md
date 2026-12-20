# Test plan: the life cycle of an invoice

Written by the Playwright planner agent, then cut and corrected by a human. Source of the expected results:
`docs/requirements.md`, rules INV-5, INV-6 and INV-8.

## Application overview

An invoice starts as a draft. From its detail page, a user sends it, marks it as paid or cancels it. Only a
draft can be edited, and only an admin deletes a draft. The invoice list is searched by number and filtered by status.

## Already covered at API level (cut from the planner's proposal)

- Every forbidden move (draft to paid, any move from paid or cancelled), the paid date, overdue invoices:
  `tests/api/invoices.api.spec.ts`
- An accountant cannot delete, another company cannot read: `tests/api/authorization.api.spec.ts`

## Test scenarios

**Seed:** `tests/e2e/seed.spec.ts`

Data for every scenario: a new customer and a draft invoice of 2 x Development day (640.00, 20%), both created
through the API. Net 1,280.00, tax 256.00, total 1,536.00.

### 1. A draft goes to sent, then to paid (INV-5, INV-6)

**Steps:**

1. Open the detail page of the draft.
2. Click "Mark as sent".
3. Click "Mark as paid".

**Expected results:**

- After step 1: the heading shows the invoice number.
- After step 2: the status is Sent and the Edit action is gone.
- After step 3: the status is Paid, a message says "Invoice <number> is now paid", and "Cancel invoice" is gone.
- The API returns the status PAID for this invoice.

### 2. A draft can be edited and the total follows (INV-6, INV-4)

**Steps:**

1. Open the detail page of the draft. The total is €1,536.00.
2. Click Edit. The quantity of line 1 is 2.
3. Change the quantity to 3 and save.

**Expected results:**

- Back on the detail page of the same invoice, the total is €2,304.00 (3 x 640.00 = 1,920.00, plus 384.00 of tax).

### 3. An admin deletes a draft (INV-6)

**Steps:**

1. Open the detail page of the draft.
2. Click Delete.

**Expected results:**

- The invoice list opens, with the message "Invoice <number> deleted".
- The API answers 404 for this invoice.

### 4. The list finds the invoice by number and filters by status (INV-8)

**Steps:**

1. Set the invoice to SENT through the API, then open the invoice list.
2. Search for the invoice number.
3. Filter by Draft.
4. Filter by Sent.

**Expected results:**

- After step 2: one row, showing the status Sent.
- After step 3: "No invoices match your filters."
- After step 4: the row of the invoice is back.

## Left out on purpose

- Cancelling from the screen: same button mechanics as "Mark as sent", the rule is proven at API level.
- Sorting and paging of the invoice list: same component as the customer list, tested there.
