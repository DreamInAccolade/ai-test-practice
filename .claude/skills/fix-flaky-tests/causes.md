# Common causes of flaky tests and their honest fix

The four families of lecture 7.1: timing, shared data, order, environment.

| Family      | Symptom in the trace                                        | Root cause                              | Fix                                                                          |
| ----------- | ----------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------- |
| Timing      | Value read with `innerText()` / `count()` right after click | Reads before the page updated           | Replace with a web-first assertion: `await expect(locator).toHaveText()`     |
| Timing      | `waitForTimeout` in the test                                | Guessing how long something takes       | Wait for the state or the response the next step needs                       |
| Timing      | List checked right after typing in a search box             | Debounce: the old list is still shown   | Wait for the response of that search (`page.waitForResponse`), then assert   |
| Timing      | Element "not stable" or detached                            | Re-render during the action             | Locators re-query by themselves: assert the final state, do not hold handles |
| Shared data | Fails only in parallel, passes alone                        | Two tests use the same row              | Create unique data per test with a factory                                   |
| Shared data | Exact count differs by a few                                | Counting in a company other tests write | Count in the stable company, or filter on the test's own data                |
| Order       | Passes first, fails on repeat                               | Test leaves state behind                | Create fresh data each run, do not reuse names                               |
| Order       | Passes in the full run, fails alone                         | Needs what an earlier test created      | Let the test create everything it needs                                      |
| Environment | Timeout on first run only                                   | Cold start or missing auth state        | Fix the setup project, do not raise the timeout                              |
| Environment | Different result near midnight or month end                 | Test depends on the clock or time zone  | Compute dates relative to today, stay away from the boundary                 |
| Not a test  | Wrong data from the server sometimes                        | APPLICATION race or defect              | Not a test problem: bug report                                               |
