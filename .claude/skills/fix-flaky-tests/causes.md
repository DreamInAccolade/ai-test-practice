# Common causes of flaky tests and their honest fix

| Symptom in the trace                                        | Root cause                              | Fix                                                                          |
| ----------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------- |
| Value read with `innerText()` / `count()` right after click | Reads before the page updated           | Replace with a web-first assertion: `await expect(locator).toHaveText()`     |
| `waitForTimeout` in the test                                | Guessing how long something takes       | Wait for the state or the response the next step needs                       |
| List checked right after typing in a search box             | Debounce: the old list is still shown   | Wait for the response of that search (`page.waitForResponse`), then assert   |
| Fails only in parallel, passes alone                        | Shared data: two tests use the same row | Create unique data per test with a factory                                   |
| Exact count differs by a few                                | Counting in a company other tests write | Count in the stable company, or filter on the test's own data                |
| Passes first, fails on repeat                               | Test leaves state behind                | Create fresh data each run, do not reuse names                               |
| Element "not stable" or detached                            | Re-render during the action             | Locators re-query by themselves: assert the final state, do not hold handles |
| Timeout on first run only                                   | Cold start or missing auth state        | Fix the setup project, do not raise the timeout                              |
| Different result near midnight or month end                 | Test depends on the clock               | Compute dates relative to today, or fix the clock with `page.clock`          |
| Wrong data from the server sometimes                        | APPLICATION race or defect              | Not a test problem: bug report                                               |
