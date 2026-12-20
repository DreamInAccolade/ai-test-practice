---
name: generate-test-data
description: Create synthetic, deterministic test data and factories for InvoiceLab, with valid, invalid and boundary-value datasets. Use when tests need new data builders, datasets for data-driven tests, or fixtures.
argument-hint: '[entity or field, for example product, or invoice dates]'
allowed-tools: Read Grep Glob Edit Write Bash(curl -s http://localhost:4200/v3/api-docs*) Bash(npm run typecheck) Bash(npm run lint)
---

# Generate test data

Data needed for: $ARGUMENTS

## Steps

1. Read the rules of the entity from the contract (`/v3/api-docs`: types, formats) and from the validation messages in existing API tests. List each rule: required, length, range, pattern, uniqueness.
2. Read `src/data/factories.ts`. Extend the existing factory instead of writing a second one.
3. For a factory: return valid data by default, accept `overrides`, make unique fields unique per call, prefix names with `QA`.
4. For a data-driven test, build three datasets with [boundaries.md](boundaries.md):
   - valid: typical values and each boundary that must be accepted
   - invalid: one broken rule per row, with the expected field and message
   - boundary: at the limit, one under, one over
5. Put datasets in `src/data/<entity>.data.ts` as typed constants with a `title` per row, so each row becomes one named test.
6. Run type check and lint.

## Output

Factory changes and dataset files, plus a table of the rules covered and those you could not confirm from the contract.

## Example

`/generate-test-data product`

## Check your work

- Datasets are constants: the same values on every run. Only unique markers (ids in names and emails) vary.
- Each invalid row breaks exactly one rule, so a failure points at one cause.

## Restrictions

- Synthetic data only. Never copy real names, emails, phone numbers, VAT numbers or anything from a production system or from your own knowledge of real companies.
- Use reserved domains (`.example`, `.test`) for emails.
- No secrets in data files.

## Troubleshooting

- A rule is not in the contract: mark it "unconfirmed" and ask. Do not guess a limit.
- Unique constraint collisions in parallel runs: the unique marker is missing from that field.
