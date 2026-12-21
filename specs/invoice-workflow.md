# Test plan: create an invoice

Source: `docs/requirements.md`, rules INV-1 to INV-4 and INV-9. Reviewed by a human before any test was written.

## Already covered at API level (do not repeat in the browser)

- The rounding table, quantities below 1, the due date before the issue date, unknown customer or product:
  `tests/api/invoices.api.spec.ts`
- Roles and tenant isolation: `tests/api/authorization.api.spec.ts`

## Browser scenarios

### 1. Create an invoice with two lines and check the totals (INV-1, INV-4, INV-9) @smoke

Data: a new customer created through the API. Products of the seed: Consulting hour (120.00, 20%),
Printed guide (24.50, 5.5%).

1. Open the new invoice form and choose the customer.
2. Line 1: Consulting hour, quantity 3. Expect the line total €360.00.
3. Add a line. Line 2: Printed guide, quantity 1. Expect the form total €457.85.
4. Save. Expect the detail page of the new invoice, a confirmation, the status Draft, the customer name and 2 lines.
5. Expect subtotal €384.50, tax €73.35 and total €457.85.

Why these numbers: 360.00 + 24.50 = 384.50. Tax 72.00 + 1.35 (1.3475 rounded half up) = 73.35.
The second line is the one that makes a rounding defect visible.

### 2. The form refuses an invoice without customer or product (INV-2, INV-3)

1. Open the new invoice form and save at once.
2. Expect "Customer is required" and "Product is required", and to stay on the form.

### 3. A line can be removed, but never the last one (INV-9)

1. Open the new invoice form. Expect the remove button of line 1 to be disabled.
2. Add a line: Team licence, quantity 2. Expect the subtotal €598.00.
3. Remove line 2. Expect the subtotal €0.00 and the remove button of line 1 disabled again.

## Left out on purpose

- Dates and notes on the form: covered by the API tests, low risk on screen.
- Status changes, editing and deleting: a later plan.
