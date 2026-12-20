# /accessibility-audit

One of the five ready-made skills of the course (not built live in a lecture). Read `SKILL.md` before the first use:
it is short, and it is the whole behaviour of the skill.

## What it does

Runs the axe-core checks, reads the findings and writes a report with what automation cannot judge.

## Try it

```
/accessibility-audit customers
```

## What you need

InvoiceLab running, npm run test:a11y works.

## What you get

reports/accessibility-<date>.md from report-template.md.

## Your review

Automated checks find only a part of the problems. The report lists what needs a manual check (keyboard, screen reader, meaning of labels).

## Make it yours

Change the steps in `SKILL.md` and the supporting files in this folder to match your project. Keep the description
precise (what it does and when to use it): Claude reads it to decide when to load the skill.
