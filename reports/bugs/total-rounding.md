# Invoice tax is one cent short when a line tax needs rounding up

- **Status:** DRAFT (to be filed by a human)
- **Rule:** INV-4 in `docs/requirements.md`: line tax is rounded half up to the cent, per line
- **Found by:** `tests/e2e/invoices/invoice-workflow.spec.ts`, "create an invoice with two lines and check the totals"
- **Environment:** InvoiceLab local, defect `TOTAL_ROUNDING` switched on (`npm run lab -- on TOTAL_ROUNDING`)

## Steps

1. Sign in as `admin@acme.test`.
2. Create an invoice with one line: 1 x Printed guide (24.50, tax 5.5%).
3. Save and read the tax on the detail page.

## Expected

Tax 1.35 (24.50 x 5.5% = 1.3475, rounded half up). Total 25.85.

## Actual

Tax 1.34. Total 25.84. The tax is cut after the second decimal instead of rounded.

## Evidence

- Failing assertion: expected `€73.35`, received `€73.34` on the invoice of the test (3 x Consulting hour + 1 x Printed guide)
- The API tests of the rounding table fail in the same way: `tests/api/invoices.api.spec.ts`, group "totals"

## Decision

The test is correct and stays unchanged. The healer agent was not allowed to change the expected value.
