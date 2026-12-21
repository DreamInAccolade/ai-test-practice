# Accessibility report: <scope>, <date>

Tool: axe-core via @axe-core/playwright, tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa. Browser: <name>.
Automated checks find only part of accessibility problems. This report is not a conformance statement.

## Summary

| Page and state | Critical | Serious | Moderate | Minor |
| -------------- | -------- | ------- | -------- | ----- |

## Automated findings

### <rule id> (<impact>) on <page>

- Element: `<selector>`
- Who is affected and how: ...
- WCAG criterion: ...
- Suggested fix for the developers: ...

## Keyboard checks

| Check                                    | Result |
| ---------------------------------------- | ------ |
| Every control reachable with Tab         |        |
| Focus always visible                     |        |
| Dialog closes with Escape, focus returns |        |
| Forms submit with Enter                  |        |

## Needs manual review (a person must do these)

- Screen reader pass on the main workflow (reading order, announcements of errors and toasts)
- Meaning of link and button names out of context
- Zoom to 200% and reflow at 320 px wide
- Content of error messages: do they explain how to fix the problem?
