# /generate-api-tests

One of the five ready-made skills of the course (not built live in a lecture). Read `SKILL.md` before the first use:
it is short, and it is the whole behaviour of the skill.

## What it does

Writes API tests from the OpenAPI document: status codes, validation, business rules, roles, tenant isolation.

## Try it

```
/generate-api-tests /api/products
```

## What you need

InvoiceLab running (the skill reads /v3/api-docs).

## What you get

New or changed files under tests/api/ and src/api/, plus a coverage report against coverage-checklist.md.

## Your review

Edits are not pre-approved: you see each diff. Run the new file with --project=api and read the assertions before you keep it.

## Make it yours

Change the steps in `SKILL.md` and the supporting files in this folder to match your project. Keep the description
precise (what it does and when to use it): Claude reads it to decide when to load the skill.
