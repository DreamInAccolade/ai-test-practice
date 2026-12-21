# /ci-quality-check

One of the five ready-made skills of the course (not built live in a lecture). Read `SKILL.md` before the first use:
it is short, and it is the whole behaviour of the skill.

## What it does

Summarises the results of a pipeline run and compares them with release-criteria.md.

## Try it

```
/ci-quality-check artifacts
```

## What you need

Artifacts of a run: gh run download <run-id> --dir artifacts (JUnit files under junit/).

## What you get

reports/quality-<date>.md with a criteria table and a recommendation: GO, GO WITH CONDITIONS or NO GO.

## Your review

Numbers come from scripts/summarize-junit.mjs, not from the model. Criteria about open defects and accessibility need your input. The release decision is yours.

## Make it yours

Change the steps in `SKILL.md` and the supporting files in this folder to match your project. Keep the description
precise (what it does and when to use it): Claude reads it to decide when to load the skill.
