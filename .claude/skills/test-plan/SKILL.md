---
name: test-plan
description: Turn a business requirement or user story with acceptance criteria into a risk-based test plan saved in specs/. Use when asked to plan tests, analyse a requirement, or before generating tests for a new feature.
argument-hint: '[requirement text, or path to a requirement file]'
allowed-tools: Read Grep Glob Write
---

# Test plan from a requirement

Write a test plan for this requirement: $ARGUMENTS

If no requirement was given, ask for it. Do not invent one.

## Steps

1. Read the requirement. List each acceptance criterion and give it an id (AC1, AC2, ...).
   If a criterion is unclear or missing (limits, roles, error messages), list it under "Open questions". Do not guess.
2. Read what already exists so you do not plan duplicates: `specs/`, the matching files in `tests/`, and the API contract if the app runs (`/v3/api-docs`).
3. Design scenarios for every criterion: the positive path, the negative paths, and the boundaries
   (empty, minimum, maximum, just outside, wrong type, wrong role, wrong company).
4. Rate each scenario with the risk table in [risk-matrix.md](risk-matrix.md): impact x likelihood gives P1, P2 or P3.
5. Choose the cheapest level that proves each scenario: API first, UI only for what the user must see.
6. Save the plan as `specs/<feature-name>.md` using [template.md](template.md). Fill the traceability table: every criterion needs at least one scenario.
7. Stop and ask the human to review the plan. Do not write test code.

## Output

One Markdown file in `specs/`, plus a short summary: number of scenarios per priority, criteria without coverage, open questions.

## Example

`/test-plan An accountant can cancel a sent invoice. A paid invoice cannot be cancelled. The customer list shows the change at once.`

## Check your work

- Every acceptance criterion appears in the traceability table.
- Every P1 scenario has a negative or boundary twin.
- No scenario depends on another scenario having run first.

## Restrictions

- Never include real customer data, credentials or tokens in a plan. Use the factories and the demo accounts.
- Plan only. Writing tests is the job of `/generate-e2e` and `/generate-api-tests`.

## Troubleshooting

- The requirement is a single sentence: produce the plan, but put the missing rules under "Open questions" at the top.
- The feature already has tests: plan only the gaps and say which scenarios are already covered, with the file name.
