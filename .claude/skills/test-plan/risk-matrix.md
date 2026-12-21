# Risk matrix

Priority = impact on the business x likelihood of a defect.

| Impact \ Likelihood                              | High (new or complex code, many inputs) | Medium | Low (stable, simple) |
| ------------------------------------------------ | --------------------------------------- | ------ | -------------------- |
| High: money, security, data of another company   | P1                                      | P1     | P2                   |
| Medium: a main workflow is blocked or misleading | P1                                      | P2     | P3                   |
| Low: cosmetic, rare path, easy workaround        | P2                                      | P3     | P3                   |

For InvoiceLab, treat as high impact: invoice totals and tax, payment status, permissions by role, tenant isolation, login.

- P1 runs on every pull request (smoke).
- P2 runs in the nightly regression.
- P3 is automated only when it is cheap, otherwise listed for exploratory testing.
