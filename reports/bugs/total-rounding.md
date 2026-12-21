# Invoice tax is one cent short when a line tax ends in half a cent

- Status: DRAFT, waiting for human review before filing
- Severity: High. Reason: wrong amounts on invoices sent to customers, and wrong tax totals.
- Priority: P1. Reason: every invoice with such a line is affected, and the amounts cannot be corrected after sending.
- Environment: InvoiceLab local (Docker Compose), API, defect switch `TOTAL_ROUNDING` on
- Found by: `tests/api/invoices.api.spec.ts` › `tax of 1 x BOOK-GUIDE is rounded half up to 1.35`
- Requirement or contract: INV-4 in `docs/requirements.md`: line tax = line net x tax rate, rounded half up to the cent, per line

## Steps to reproduce

1. Sign in as an admin of the Acme company (demo account).
2. Create an invoice with one line: 1 x Printed guide (24.50, tax rate 5.5%).
3. Save and read the tax on the invoice page.

Or as one request:

```http
POST /api/invoices
Authorization: Bearer <masked>

{ "customerId": <any customer>, "issueDate": "<today>", "dueDate": "<today + 30>",
  "lines": [{ "productId": <id of BOOK-GUIDE>, "quantity": 1 }] }
```

## Expected

Tax 1.35 (24.50 x 5.5% = 1.3475, rounded half up). Total 25.85.

## Actual

Tax 1.34. Total 25.84.

## Evidence

- Error: `Expected: 1.35 Received: 1.34` on `expect(invoice.taxTotal).toBe(tax)`
- Same cause, three more failing tests: `the server computes net, tax and total per line`,
  `tax of 1 x HOST-BASIC is rounded half up to 4` (received 3.99), and the browser test
  `create an invoice with two lines and check the totals` (expected €73.35, received €73.34)
- Frequency: fails 3 of 3 runs

## Impact

Every invoice with a line whose tax has a third decimal of 5 or more is one cent short per line.
The customer is charged too little, and the tax declared is too low.

## Suspected cause (a guess, not verified)

The tax is cut after the second decimal instead of rounded half up.

## Notes for retest

The failing tests stay unchanged. When the fix is in, this command must pass:
`npx playwright test tests/api/invoices.api.spec.ts --project=api`
