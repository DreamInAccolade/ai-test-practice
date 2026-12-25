# API accepts invoice lines with a quantity of 0 or below

- Status: DRAFT, waiting for human review before filing
- Severity: High. Reason: invoices with zero or negative totals are created, so revenue and outstanding figures on the dashboard become wrong.
- Priority: P2. Reason: the browser form is not proven to allow it, but any API client can create these invoices today.
- Environment: InvoiceLab local (Docker Compose) at commit d54ff37, API, 2026-12-25, defect switch `NEGATIVE_QUANTITY` on
- Found by: `tests/api/invoices.api.spec.ts:83` › `validation errors › a quantity of 0 is refused` and `validation errors › a quantity of -1 is refused`
- Requirement or contract: INV-3 in `docs/requirements.md`: "The quantity is at least 1."

## Steps to reproduce

As an admin of Acme (demo account), with an existing Acme customer and the seed product CONS-HOUR (120.00, tax 20%):

```http
POST /api/invoices
Authorization: Bearer <masked>
Content-Type: application/json

{
  "customerId": <an Acme customer id>,
  "issueDate": "2026-12-25",
  "dueDate": "2027-01-24",
  "lines": [ { "productId": <CONS-HOUR id>, "quantity": -1 } ]
}
```

Repeat with `"quantity": 0`.

## Expected

`400 Bad Request` with the field error `{ "lines[0].quantity": "Quantity must be at least 1" }`. No invoice is created.

## Actual

`201 Created` for both values. The invoices are saved as drafts and show on the dashboard:

- quantity -1: INV-2026-0053, total **-€144.00**
- quantity 0: INV-2026-0052, total **€0.00**

## Evidence

- Error (both): `status of http://localhost:4200/api/invoices. Expected: 400, Received: 201`
- Error context: `test-results/invoices.api-validation-errors-a-quantity-of-0-is-refused-api/error-context.md` and `test-results/invoices.api-validation-errors-a-quantity-of--1-is-refused-api/error-context.md`
- Traces: `trace.zip` in the same folders (open with `npx playwright show-trace <path>`), plus the `-repeat1` and `-repeat2` folders
- Screenshot showing the created invoices on the dashboard: `test-results/auth-login-signed-in-sign-out-ends-the-session-chromium/test-failed-1.png` (taken during another test of the same run)
- Frequency: each value fails 3 of 3 runs when run alone (`--repeat-each=3`)

## Impact

Companies get draft invoices with zero or negative totals. A negative invoice works as a hidden credit note. Once such an invoice is sent or paid, it lowers the outstanding and paid revenue figures.

## Suspected cause (a guess, not verified)

The API does not check the minimum on the line quantity. This matches the lab switch `NEGATIVE_QUANTITY`. Not checked: whether the browser form also lets a user enter 0 or a negative number, and whether updating an existing invoice (`PUT`) has the same gap.

## Notes for retest

The failing tests stay unchanged. When the fix is in, this command must pass:
`npx playwright test tests/api/invoices.api.spec.ts --project=api -g "quantity of"`
