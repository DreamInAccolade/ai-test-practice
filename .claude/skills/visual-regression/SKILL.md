---
name: visual-regression
description: Capture and compare Playwright screenshot baselines for InvoiceLab pages, analyse visual differences including responsive layouts, and report them. Baselines are only updated after explicit human review. Use when asked about visual or screenshot tests.
argument-hint: '[page or component] [optional: compare | add]'
allowed-tools: Read Grep Glob Edit Write Bash(npm run test:visual) Bash(npx playwright test --project=visual *)
---

# Visual regression

Target: $ARGUMENTS

## Steps

1. Run the comparison: `npm run test:visual`. Baselines live next to the spec in `tests/e2e/quality/visual.spec.ts-snapshots/`.
2. For each failure, open the three images in `test-results/`: `-expected`, `-actual`, `-diff`. Describe the difference in words: what moved, by how much, on which element.
3. Classify each difference:
   - UNEXPECTED (layout shift, overlap, wrong size or colour, missing element): an application defect. Offer `/bug-report`. Do not update the baseline.
   - EXPECTED (an approved design change): list it for the human to approve.
   - NOISE (animation, caret, dynamic data, fonts): fix the TEST: mask the dynamic region, use the stable company, never loosen the threshold for the whole image.
4. To add a screenshot test: use the stable company (`authFile('stable')`), wait for the final state, prefer one component over a full page, mask dynamic regions, add phone width (390 px) for responsive pages.
5. Report with one row per screenshot: name, result, classification, what the human must decide.

## Updating baselines

You do not update baselines. When differences are EXPECTED, give the human this command and the list of images to look at:

`npx playwright test --project=visual --update-snapshots`

The human runs it, looks at every changed image, and commits them. The project settings deny this command to Claude on purpose.

## Example

`/visual-regression dashboard compare`

## Check your work

- Every difference is classified, and none is classified NOISE without a named cause.
- No `maxDiffPixels`, `maxDiffPixelRatio` or `threshold` was raised to hide a difference.

## Restrictions

- Baselines depend on the operating system and browser build: compare only against baselines made in the same environment (the CI image for CI).
- Never delete a baseline to make a test "pass" by re-creating it.

## Troubleshooting

- First run fails with "A snapshot doesn't exist": normal. The human creates and reviews the first baselines.
- Everything differs by a few pixels: baselines came from another OS. Recreate them in the right environment.
