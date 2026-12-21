# Release criteria (the team owns this file: change the numbers here, not in a report)

| #   | Criterion                                            | Target        |
| --- | ---------------------------------------------------- | ------------- |
| 1   | Smoke tests (@smoke) passed                          | 100%          |
| 2   | Regression tests passed                              | 100%          |
| 3   | Failed tests with an open, triaged bug report        | all of them   |
| 4   | Open defects of severity Critical or High            | 0             |
| 5   | Flaky tests in this run                              | at most 2%    |
| 6   | Skipped tests                                        | 0 unexplained |
| 7   | All browser projects ran (chromium, firefox, webkit) | yes           |
| 8   | Accessibility: critical or serious axe violations    | 0             |

- GO: all criteria met.
- GO WITH CONDITIONS: only criteria 5 or 6 are missed, each item has an owner and a date.
- NO GO: any of criteria 1, 2, 3, 4, 7 or 8 is missed.
