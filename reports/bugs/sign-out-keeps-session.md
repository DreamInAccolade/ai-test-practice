# Sign out leaves the user signed in on the dashboard

- Status: DRAFT, waiting for human review before filing
- Severity: High. Reason: a user who signs out on a shared computer leaves their company's invoices and customers open to the next person.
- Priority: P1. Reason: it affects every user on every sign out, and sign out is a smoke test.
- Environment: InvoiceLab local (Docker Compose) at commit d54ff37, Chromium (Playwright 1.66.1), 2026-12-25, defect switch `UI_LOGOUT` on
- Found by: `tests/e2e/auth/login.spec.ts:79` › `signed in › sign out ends the session`
- Requirement or contract: AUTH-2 in `docs/requirements.md`: "Signing out ends the session: after it, the pages need a new sign in."

## Steps to reproduce

1. Sign in as an admin of the Acme company (demo account Alice Admin).
2. Open the dashboard.
3. Click "Sign out" at the top right.

## Expected

The login page opens with the heading "Sign in to InvoiceLab". After that, opening `/dashboard` sends the user back to `/login`.

## Actual

Nothing visible changes. The dashboard stays open, and the header still shows "Alice Admin · Admin · Acme Trading" and the "Sign out" button. The login heading never appears (waited 5 s).

## Evidence

- Error: `expect(locator).toBeVisible() failed. Locator: getByRole('heading', { name: 'Sign in to InvoiceLab' }). Error: element(s) not found`
- Screenshot: `test-results/auth-login-signed-in-sign-out-ends-the-session-chromium/test-failed-1.png` (dashboard still shown after the click)
- Page snapshot: `test-results/auth-login-signed-in-sign-out-ends-the-session-chromium/error-context.md`
- Trace: `test-results/auth-login-signed-in-sign-out-ends-the-session-chromium/trace.zip` (open with `npx playwright show-trace <path>`), plus the `-repeat1` and `-repeat2` folders
- Frequency: fails 3 of 3 runs when run alone (`--repeat-each=3`)

## Impact

Every user. Signing out does not protect the account. On a shared or public computer, the next person keeps full access to the company's customers, invoices and revenue figures with the role of the previous user.

## Suspected cause (a guess, not verified)

The session token stays in the browser after sign out, so the app still treats the user as signed in. This matches the description of the lab switch `UI_LOGOUT`. The trace was not opened to check whether the token is in local storage or in a cookie. It is also not known whether the token still works against the API after sign out.

## Notes for retest

The failing test stays unchanged. When the fix is in, this command must pass:
`npx playwright test tests/e2e/auth/login.spec.ts --project=chromium -g "sign out ends the session"`
