# /generate-test-data

One of the five ready-made skills of the course (not built live in a lecture). Read `SKILL.md` before the first use:
it is short, and it is the whole behaviour of the skill.

## What it does

Builds factories and data sets (valid, invalid, boundary) for a resource, deterministic and synthetic.

## Try it

```
/generate-test-data customer
```

## What you need

InvoiceLab running for the contract, src/data/factories.ts as the style to follow.

## What you get

Changes in src/data/ and a table of the boundary values it chose (boundaries.md).

## Your review

Never real personal data. Check that every boundary value comes from a rule in docs/requirements.md.

## Make it yours

Change the steps in `SKILL.md` and the supporting files in this folder to match your project. Keep the description
precise (what it does and when to use it): Claude reads it to decide when to load the skill.
