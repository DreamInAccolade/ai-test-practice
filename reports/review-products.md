# Test review: product management suite (branch `products-suite`)

- **Date:** 2026-12-25
- **Scope:** uncommitted changes on `products-suite`. New files: `tests/api/products.api.spec.ts`, `tests/e2e/products.spec.ts`, `src/pages/products.page.ts`, `src/pages/product-form.page.ts`, `src/data/products.data.ts`. Changed files: `src/data/factories.ts`, `src/fixtures/test.ts`, `src/pages/invoice-form.page.ts`. Checked against `CLAUDE.md`, the approved plan `specs/product-management.md` and `docs/requirements.md`.
- **Reviewer:** independent test quality reviewer. Read-only: I changed no files.

## Verdict: APPROVE WITH CHANGES (REQUEST CHANGES)

Nothing here weakens the suite. I found no skip, fixme, fail, `.only`, raised timeout, retry, `waitForTimeout`, `networkidle`, credential or change under `app/`. Every one of the 18 plan scenarios has at least one test. The API assertions are mostly exact and check the saved data. Before merge, fix four things: a "nothing saved" check in the browser test that is weaker than the API one, a precondition in 3.2 that can break as data grows, a read-permission test that cannot fail on content, and a browser test that bets on the answer to open question 7. The two known API failures follow from the approved plan, but they need a human decision, not a test change (see below).

---

## Findings

### Blocking

None. Nothing in the diff removes, loosens or skips an assertion.

### Should fix

1. **`tests/e2e/products.spec.ts:30-31`: weak "nothing saved" check in scenario 2.1.**
   - **Problem:** `api.findProducts(invalid.sku)` reads only the first page (size 100). It filters with exact case, on the SKU only. The SKU has just 2 characters, so the search matches parts of many SKUs and names, and the product could sit on a later page. If the app stored the product with a changed SKU (for example in capitals), the check misses it. The API spec already has a stronger helper (`expectNoProductWithSku` plus `expectNotSaved`: every page, case ignored, and the name checked too).
   - **Why it matters:** PROD-1 / AC6 and strategy R1 ("nothing saved"). The checklist says a negative test proves nothing changed.
   - **Fix:** move `getProduct`, `expectNoProductWithSku` and `expectNotSaved` (`tests/api/products.api.spec.ts:17-50`) into `src/api/api-client.ts` or a shared helper, and call them here with `invalid.sku` and `invalid.name`. This also removes the duplicated filter-then-`toEqual` block (CLAUDE.md, no copy-paste).

2. **`tests/api/products.api.spec.ts:159-160`: the 3.2 precondition depends on Acme having at most 100 products.**
   - **Problem:** `api.findProducts('')` reads one page of 100, sorted by name. Each run adds about 60 "QA Product …" rows to Acme. They sort before seed names that start with R to Z, so a shared seed SKU can drop to page 2. The test then fails with "a SKU must exist in the seed of both companies" even though the app is correct.
   - **Why it matters:** CLAUDE.md, tests must pass alone and in parallel. Checklist: no exact counts on Acme, and here the test relies on Acme's size without saying so.
   - **Fix:** go the other way round. List the Globex products (Globex has a stable size), then for each one call `api.findProducts(p.sku)` in Acme and keep the first exact SKU match. Or page through Acme like `expectNoProductWithSku` does.

3. **`tests/api/products.api.spec.ts:199-207`: "an accountant can read the product list" cannot fail on content.**
   - **Problem:** it asserts only status 200 and the contract shape. An empty list, or a list from the wrong company, passes. The contract is a hint, never the expected result (plan, line 10).
   - **Why it matters:** PROD-3 ("an accountant sees the list"), AC10. Checklist: assert a business result with an exact value.
   - **Fix:** create a product with `api`, then assert `(await accountant.findProducts(product.sku)).content` `toEqual([product])`.

4. **`tests/e2e/products.spec.ts:45-46, 65`: scenario 2.2 tests a guessed answer to open question 7.**
   - **Problem:** the comment says the on-screen default of Active is open question 7. The test still leaves the box as the form shows it and asserts `active: true` through the API. If the product owner says "unticked by default is fine", the test fails for a non-defect. On a form the box always "says" something, so the PROD-1 sentence "active unless it says otherwise" does not settle what the screen should show. The plan's own Expected line ("`active: true` (question 7 …)") is ambiguous in the same way.
   - **Why it matters:** plan line 10: where the requirement is silent, the scenario does not assert the point. PROD-1 is already covered on the API by 1.4.
   - **Fix:** tick the box on purpose (`productForm.fill({ ..., active: true })`) and keep the `active: true` assertion. Leave the default unasserted until question 7 is answered. Also ask the human to clarify the plan line.

5. **`src/data/products.data.ts:66-70` (lower-case SKU) and `:89-93`, `:119` (price 10.005): rows that depend on open questions.**
   - **Problem:** question 4 asks "is a lower-case SKU refused or turned into capitals?" Question 2 asks the business to confirm that 10.005 is refused, not rounded. The rows assert refusal. The plan lists both rows and expects refusal, and PROD-1 says "capital letters" and "at most 2 decimals". So the tests do follow the approved plan. But they are still bets until the business answers.
   - **Why it matters:** the memory rule "requirement changes need business confirmation", and plan line 10.
   - **Fix:** no code change needed now. Add an annotation to each row (`{ type: 'open-question', description: 'plan Q4' }` / `'plan Q2'`) so whoever triages a future failure knows the expectation is waiting for confirmation. Same for the 5.5 tax rate row (`products.data.ts:43`, question 1, decimals).

6. **`tests/e2e/products.spec.ts:25`: the name message bets on question 6.**
   - **Problem:** the plan says "name length: question 6", meaning a field that stops typing at 120 characters might be accepted instead of a message. The test asserts that a name message appears. It passes today because the input has no `maxlength`. If the front end adds one, `fill` cuts the text to 120 characters and the test fails for a behaviour the business may accept.
   - **Why it matters:** plan line 10.
   - **Fix:** keep the assertion, but annotate it with "plan Q6". Or split the name case into its own test that names the question.

7. **`tests/e2e/products.spec.ts:50`: toast wording taken from the app.**
   - **Problem:** `toContainText('created')` is the app's text (`Product <name> created` in `products.ts:174`). No requirement defines it.
   - **Why it matters:** CLAUDE.md: expected results come from the requirements, never from the screen. The plan only asks for "a confirmation".
   - **Fix:** keep `toContainText(product.name)` on the toast and drop the `'created'` line. Or record the text as a requirement through question 5.

### Nit

8. **`tests/e2e/products.spec.ts:53-56`:** `toContainText('€24.50')` and `'5.5%'` on the whole row are substring matches, and the currency and percent format comes from the screen. Add cell locators to `ProductsPage` (for example `priceCell(name)`, `rateCell(name)`) and use exact `toHaveText`. Ask the human whether the display format is a requirement. While there, assert the row's status cell shows `Active`.
9. **`src/pages/product-form.page.ts:38-41`:** `fieldError` uses test ids, which are last in the locator order. The inputs have `aria-describedby` pointing at the message, so the test could assert `await expect(productForm.sku).toHaveAccessibleDescription(/.+/)`. That uses a role-based locator and also proves the message is linked to the field.
10. **`src/pages/products.page.ts:38-40`:** `rowActions` counts only `button`s. If an edit or delete action ever becomes a link, `toHaveCount(0)` in 5.1 (`tests/e2e/products.spec.ts:86`) passes without proving anything. Count `button` and `link` together, for example `this.row(name).getByRole('button').or(this.row(name).getByRole('link'))`.
11. **`src/pages/products.page.ts:6-13`:** `heading`, `rows`, `emptyMessage`, `error` and `pagination` are not used. Remove them or use them, so the page object only carries locators that are proven.
12. **`tests/api/products.api.spec.ts:292`:** `toMatch(/not found/i)` checks wording. Plan 6.3 and AUTH-4 ("not found") do justify it, unlike the other messages under question 5. Add a comment that says so, so nobody copies the pattern elsewhere.
13. **`tests/api/products.api.spec.ts:305-306, 293-295`:** the 7.1 and 6.3 GETs parse JSON without checking the status first. Assert `status()` 200 before `.json()` so a server error gives a clear failure.
14. **`tests/api/products.api.spec.ts:335`:** `createProduct` in "a search term that matches no name or SKU returns nothing" adds nothing to the proof. Remove it.
15. **`tests/api/products.api.spec.ts:209-249` vs `tests/api/authorization.api.spec.ts:18-29`:** the three 403 checks now exist twice. The plan asked to add the gaps (unchanged state, deactivate, list read). It did not ask for a parallel copy. Low cost, but ask the human whether the old test should stay as it is or point to the new tests.
16. **`src/data/factories.ts` `skuCharacters`:** the accepted risk of a 3-character SKU collision is documented and the setup project resets the seed before each run. That is fine as the plan's prerequisite allowed, but the human has not yet recorded the decision ("The human decides").

---

## The two known API failures

| Test                                                                        | Observed                                                                                                                                                      |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `1.2 … a unit price that is a string is refused with an error on unitPrice` | 400 `application/problem+json`, nothing saved (both checks pass), then `errors` is empty: `[]` received, `["unitPrice"]` expected (`products.api.spec.ts:80`) |
| `1.2 … a tax rate that is a string is refused with an error on taxRate`     | same, `["taxRate"]` expected                                                                                                                                  |

**Judgement: the plan justifies these failures, PROD-1 alone does not. Keep the assertions. A human decides what comes next.**

- Plan 1.2 (approved) expects for every row "400, an `application/problem+json` answer whose `errors` names the field in error". The test does exactly that, so it is a correct check of the approved plan.
- The business rule itself is upheld: the API refuses the body (400) and saves nothing. The test asserts both before the failing line, which is the right order (`products.api.spec.ts:77-80`). So the data is safe. The defect is that the API does not name the field.
- Cause, read-only: `ApiErrorHandler.java:56-59` maps `HttpMessageNotReadableException` to a generic "Bad request / The request could not be read." with no `errors`. A client cannot tell which field had the wrong type.
- Do not loosen the assertion and do not add `test.fail`. Options for the human: (a) file a low-severity defect with `/bug-report` (API error usability, plan 1.2) and keep the tests failing, or (b) if the business decides that type errors need not name the field, amend the plan first, then the test, with a requirement behind the change.

---

## Coverage

- **Plan scenarios without a test:** none. All of 1.1-1.4, 2.1, 2.2, 3.1, 3.2, 4.1, 4.2, 5.1, 6.1-6.3, 7.1, 7.2, 8.1 and 8.2 are present.
  - 1.1: the tax rate 0 and 100 rows are left out on purpose until question 1 is answered (`products.data.ts:44`). This is correct.
  - 1.2: all 17 rows of the plan table are present.
  - 3.2 uses the read-only option the plan prefers (question 17).
- **Tests that match no scenario:** none.
- **Missing negatives or checks of saved data:** finding 3 (the accountant read has no content check), and finding 1 (the browser "nothing saved" check is weaker than the API one).
- **Assertions per test:** the lowest is 1, in "7.2 search finds a product by its full name", "7.2 search finds a product by its full SKU" and "7.2 a search term that matches no name or SKU returns nothing". The first two are exact `toEqual([product])`, which is acceptable. In the browser tests the lowest is 2, in "an inactive product is not offered on the invoice form".

## What is good

- Expected values come from the requirements: INV-4 totals in 8.2 (100 x 20% = 20, total 120), PROD-4 ten per page on the stable Umbrella company, AUTH-4 404 (not 403) in 6.1.
- Writes are checked in the data, not on the screen alone: 1.1 and 4.1 compare the POST/PUT answer and a following GET exactly (`toEqual({ id: expect.any(Number), ...data })`). 1.3, 4.2 and 6.1 prove the product is unchanged after each refusal.
- The negative tests check "nothing saved" before the field check, so a field mismatch cannot hide a saved row. `expectNoProductWithSku` pages through the results and ignores case, which catches a SKU the app turned into capitals.
- Every negative has its positive twin: 6.1 and 6.2 include the Acme positive, 8.1 proves the choice list loaded (`toHaveCount(1)`) before it asserts the absence, and 5.1 asserts the row before `toHaveCount(0)`. These absence checks can therefore fail.
- Data rules are followed: each test makes its own data with factories, writes go to Acme only, Umbrella and Globex are read only, and passwords come from `authFile` / `apiAs`.
- The page objects hold no assertions, use role and label locators (test id only for the field messages) and read clearly. `searchFor` waits for the exact search response instead of sleeping. The fixtures and `productOption` are small and focused.
- The data-driven datasets in `products.data.ts` break one rule per row and name the field in error. Open questions are written down at the point where they apply.
- Spec files import `test` and `expect` from `src/fixtures/test`.

## Run results observed

| Command                                                             | Result                                                                      |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `npm run lint`                                                      | clean, no output                                                            |
| `npm run typecheck`                                                 | clean                                                                       |
| `npm run lab -- status`                                             | all planted defects `[off]`                                                 |
| `npx playwright test tests/api/products.api.spec.ts --project=api`  | **49 passed, 2 failed** (the two wrong-type rows of 1.2, see above), 23.4 s |
| `npx playwright test tests/e2e/products.spec.ts --project=chromium` | **4 passed** (plus 4 setup), 24.1 s                                         |

Error context read: `test-results/products.api-1-2-a-product-ad5bf--with-an-error-on-unitPrice-api/error-context.md`.

## Open questions for the human

1. **The two wrong-type failures:** file a defect (keep them red), or ask the business whether a type error must name the field, then amend plan 1.2? Please do not loosen the test before you decide.
2. **Question 7, default Active on screen:** do you accept the change in finding 4 (tick the box on purpose, leave the default unasserted)? The current plan line 231 can be read both ways.
3. **Questions 2 and 4 (10.005 refused, lower-case SKU refused):** the tests assert refusal, as the plan says. Please get business confirmation, or accept that these rows may change.
4. **The 3-character SKU collision risk** (`skuCharacters`): do you accept it, as the plan's prerequisite asked you to decide?
5. **Duplicate accountant 403 tests:** keep `tests/api/authorization.api.spec.ts:18-29` as it is, or point it to the new 4.2 tests?
6. **Display format** (`€24.50`, `5.5%`): is it a requirement? If not, should 2.2 check only the saved values through the API?
7. **Contract checks:** is `contract.expectMatches` inside the functional tests wanted, given that `tests/api/contract.api.spec.ts` exists and the plan treats the contract as a hint only?
