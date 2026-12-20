---
name: generate-api-tests
description: Generate Playwright API tests from the OpenAPI document of InvoiceLab, covering status codes, response schemas, validation, roles and tenant isolation. Use when asked to write or extend REST API tests.
argument-hint: '[endpoint or resource, for example /api/products]'
allowed-tools: Read Grep Glob Edit Write Bash(curl -s http://localhost:4200/v3/api-docs*) Bash(npx playwright test *) Bash(npm run lint) Bash(npm run typecheck)
---

# Generate API tests

Generate API tests for: $ARGUMENTS

## Steps

1. Get the contract: `curl -s http://localhost:4200/v3/api-docs`. Read the paths, parameters and schemas of the target resource.
   If the app is not running, ask the human to start it (`npm run app:up`). Do not work from memory.
2. Read `src/api/api-client.ts`, `src/api/contract.ts` and the existing specs in `tests/api/` to avoid duplicates.
3. Build the coverage table from [coverage-checklist.md](coverage-checklist.md) for each operation and show it before writing code.
4. Write the tests in `tests/api/<resource>.api.spec.ts`:
   - success: exact status code and body values, then `contract.expectMatches('<Schema>', body)`
   - validation: one data-driven test per rule, asserting the field name and message with `expectProblem`
   - roles: each role allowed and refused (`apiAs('accountant')`), and check the refused action changed nothing
   - tenant isolation: another company gets 404 on read, update and delete (`apiAs('otherTenant')`)
5. Run `npx playwright test <file> --project=api`, then lint and type check.
6. Report the coverage table with a result per row, and every difference between the contract and the real behaviour as a suspected defect.

## Output

Spec files under `tests/api/`, additions to `ApiClient` if a typed helper was missing, and the coverage report.

## Example

`/generate-api-tests /api/products`

## Check your work

- Every documented status code of the operation is produced by at least one test.
- Every 4xx test also proves that the data did not change.
- No test depends on ids or counts of the Acme company (other tests write there).

## Restrictions

- Never send requests to any host other than the local InvoiceLab. Never print or store tokens.
- Never call `/api/_lab/reset` from a test: it would wipe the data of tests running in parallel.

## Troubleshooting

- Status 401 everywhere: the token fixture failed, check that the app runs and the password env var is right.
- The schema says a field is required but the answer omits it: that is a contract defect. Report it, do not relax the check.
