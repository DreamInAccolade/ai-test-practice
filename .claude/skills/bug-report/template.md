# <What is wrong, where> (for example: Invoice tax is one cent short when a line's tax ends in half a cent)

- Status: DRAFT, waiting for human review before filing
- Severity: Critical | High | Medium | Low. Reason: ...
- Priority: P1 | P2 | P3. Reason: ...
- Environment: InvoiceLab <version or commit>, <browser and version or "API">, <date>
- Found by: `<test file>` › `<test title>`
- Requirement or contract: <source of the expected behaviour>

## Steps to reproduce

1. Sign in as <role> (demo account, no real credentials here)
2. ...

Or as one request:

```http
POST /api/invoices
Authorization: Bearer <masked>

{ ... smallest body that shows the defect ... }
```

## Expected

...

## Actual

...

## Evidence

- Error: `<the assertion message>`
- Screenshot: `test-results/.../test-failed-1.png`
- Trace: `test-results/.../trace.zip` (open with `npx playwright show-trace <path>`)
- Frequency: fails <n> of <n> runs

## Impact

Who is affected and what it costs them.

## Suspected cause (a guess, not verified)

...

## Notes for retest

The failing test stays unchanged. When the fix is in, this command must pass: `npx playwright test <target>`
