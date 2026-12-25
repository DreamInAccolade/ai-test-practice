# Any company can read another company's invoice by id

- Status: DRAFT, waiting for human review before filing
- Severity: Critical. Reason: one customer company sees another company's confidential data (customer, lines, amounts), which is a data breach.
- Priority: P1. Reason: invoice ids count up, so any signed-in user can read every invoice of every company by trying ids.
- Environment: InvoiceLab local (Docker Compose) at commit d54ff37, API, 2026-12-25, defect switch `TENANT_LEAK` on
- Found by: `tests/api/authorization.api.spec.ts:48` › `tenant isolation › a company cannot read, change or delete an invoice of another company`
- Requirement or contract: AUTH-4 in `docs/requirements.md`: "A user only sees and changes the data of their own company. The data of another company answers 'not found'."

## Steps to reproduce

1. As an admin of Acme (demo account), create a customer and an invoice with one line (1 x CONS-HOUR). Note its id, for example 72.
2. Sign in as a user of Globex (demo account for tenant isolation).
3. As the Globex user, read the Acme invoice:

```http
GET /api/invoices/72
Authorization: Bearer <masked Globex token>
```

## Expected

`404 Not Found`, as for an id that does not exist, so the ids of other companies stay secret.

## Actual

`200 OK`. The Acme invoice is returned to the Globex user. Seen on invoice ids 69, 72, 73 and 76 in four separate runs.

## Evidence

- Error: `status of http://localhost:4200/api/invoices/72. Expected: 404, Received: 200`
- Error context: `test-results/authorization.api-tenant-i-2c87f--invoice-of-another-company-api/error-context.md`
- Trace: `test-results/authorization.api-tenant-i-2c87f--invoice-of-another-company-api/trace.zip` (open with `npx playwright show-trace <path>`), plus the `-repeat1` and `-repeat2` folders
- Frequency: fails 3 of 3 runs when run alone (`--repeat-each=3`)

## Impact

All companies on the platform. Any signed-in user of any company can read the invoices of all other companies, including customer names and amounts. Because ids are sequential, the whole invoice table can be read by trying ids.

## Suspected cause (a guess, not verified)

The read-by-id endpoint for invoices loads the invoice by id without checking that it belongs to the caller's company. This matches the lab switch `TENANT_LEAK`.

Not checked yet: the test stops at the first failed assertion, so the change of status (`PATCH /api/invoices/{id}/status`) and `DELETE /api/invoices/{id}` across companies were not reached. They may leak too. The customer tenant test passes, so customers are not affected.

## Notes for retest

The failing test stays unchanged. It also covers the status change and the delete across companies, so it will check those once the read is fixed. When the fix is in, this command must pass:
`npx playwright test tests/api/authorization.api.spec.ts --project=api -g "invoice of another company"`
