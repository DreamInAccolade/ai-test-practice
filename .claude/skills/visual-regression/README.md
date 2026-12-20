# /visual-regression

One of the five ready-made skills of the course (not built live in a lecture). Read `SKILL.md` before the first use:
it is short, and it is the whole behaviour of the skill.

## What it does

Compares screenshots with the baselines and explains each difference. Never updates a baseline by itself.

## Try it

```
/visual-regression dashboard
```

## What you need

Baselines created on YOUR operating system (they are per platform), npm run test:visual works.

## What you get

A comparison report: which screenshot differs, where, and whether it looks like a defect or a wanted change.

## Your review

Updating baselines is denied to the agent by the permission rules. You look at the diff image, then you run the update yourself.

## Make it yours

Change the steps in `SKILL.md` and the supporting files in this folder to match your project. Keep the description
precise (what it does and when to use it): Claude reads it to decide when to load the skill.
