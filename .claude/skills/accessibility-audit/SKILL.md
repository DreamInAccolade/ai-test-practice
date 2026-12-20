---
name: accessibility-audit
description: Run axe-core accessibility checks on InvoiceLab pages, check keyboard use and labels, and write an accessibility report that separates automated findings from points that need a human. Use when asked for an accessibility audit or a WCAG check.
argument-hint: '[page path or area, for example /customers/new]'
allowed-tools: Read Grep Glob Write Bash(npm run test:a11y) Bash(npx playwright test *)
---

# Accessibility audit

Audit: $ARGUMENTS

## Steps

1. Run the existing checks: `npm run test:a11y`. Read `src/fixtures/axe.ts` to see which WCAG tags are scanned.
2. If the target page has no axe test yet, add one to `tests/e2e/quality/accessibility.spec.ts` in the same style
   (reach the state, wait for the content, `await expectNoAxeViolations(page, testInfo)`). Scan each important state: empty, filled, with errors, with a dialog open.
3. For each violation, read the `axe-results` attachment: rule id, impact, element, the help text.
4. Add keyboard checks where they are missing: reach and use each control with Tab, Enter, Space and Escape; focus is visible; focus returns after a dialog closes.
5. Write the report to `reports/accessibility-<date>.md` with [report-template.md](report-template.md).
6. A violation is an APPLICATION defect. Do not disable the rule or exclude the element to get a pass: list it and offer `/bug-report`.

## Output

The report file, any new test, and a three-line summary: violations by impact, pages scanned, manual checks still needed.

## Example

`/accessibility-audit /invoices/new`

## Check your work

- Each finding names the rule, the element and the user who is affected ("a screen reader user cannot tell what this field is").
- The "Needs manual review" section is never empty: automated tools detect only part of the problems.

## Restrictions

- Never claim that a page "is accessible" or "meets WCAG" from automated checks alone.
- Never use `disableRules` or `exclude` unless a human approved it and the reason is written next to it.

## Troubleshooting

- axe finds nothing on a page that is still loading: wait for the real content before scanning.
- Colour contrast results differ between browsers: report the browser with the result.
