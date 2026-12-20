# Test review checklist

## Assertions (most important)

- Each test asserts a business result with an exact value. `toBeVisible()` alone on a page element is not a result.
- No vague matcher where an exact one is possible: `toBeTruthy`, `toBeDefined`, `toContain` on a whole page.
- After a write, the saved state is confirmed (API or reload), not only the toast.
- Negative tests assert the error AND that nothing changed.
- No assertion inside `try/catch`, no `if` around an `expect`, no `expect.soft` hiding a real failure.

## Reliability

- No `waitForTimeout`, `networkidle`, `force: true`, `.first()` or `.nth()` to dodge an ambiguous locator.
- Locators by role, label or test id. No CSS chains tied to layout, no XPath.
- No retry or timeout raised to hide a timing problem.

## Isolation

- The test creates its own data with factories. No dependency on another test or on test order.
- No exact counts on the Acme company. Exact counts only on the stable company.
- No shared mutable variable across tests, except data created in `beforeEach`.

## Maintainability

- Locators and actions in page objects, assertions in tests.
- No copy-pasted block of 5 lines or more: move it to a fixture, a factory or a page object.
- Titles state the behaviour. One behaviour per test.
- No credential, token or real personal data.

## Forbidden changes (REJECT)

- A removed or loosened assertion without a requirement change that justifies it.
- `test.skip`, `test.fixme`, `test.fail`, `.only`.
- A screenshot baseline updated without a human having looked at the image.
- Any edit under `app/`.
