# Test plan: product management

- Requirement: PROD-1 to PROD-5 in `docs/requirements.md`, with the related rules AUTH-3 (roles), AUTH-4 (tenant
  isolation) and INV-3 (invoice lines take the product price).
- Strategy: `docs/test-strategy.md` (risks R1 to R4, levels, data rules). Where this plan goes beyond the strategy,
  the scenario says so and waits for the human's decision.
- Author: QA engineer with Claude Code (qa-architect, `/test-plan`), reviewed by: pending
- Status: APPROVED

Expected results come from the requirement text. Where the requirement is silent, the scenario does not assert
the point and the gap is listed below. The approved OpenAPI contract is quoted only as a hint, never as the
expected result.

## Open questions

Questions for the business (product owner). The scenario ids that depend on each answer are in brackets.

1. **Tax rate limits (PROD-1).** "Between 0 and 100": are 0 and 100 included? The contract accepts both, the rule
   does not say. How many decimals may a tax rate have (the seed uses 5.5)? [1.1, 1.2]
2. **Price limits (PROD-1).** Is there a maximum unit price? A price with 3 decimals (10.005): this plan expects it
   to be refused and nothing saved (strategy R1 "nothing saved"). Please confirm it must not be rounded instead. [1.1, 1.2]
3. **Name (PROD-1).** Is a name required? PROD-1 only gives a maximum; CUS-1 says a customer "needs" a name, and the
   contract allows an empty product name (minLength 0). Is the name trimmed like a customer name (CUS-2)? [1.2]
4. **SKU format (PROD-1).** Is a SKU made only of dashes or only of digits valid ("---", "123")? Is a SKU with
   spaces around it refused or trimmed? Is a lower-case SKU refused or turned into capitals? This plan only expects
   refusal for values the rule clearly excludes. [1.1, 1.2]
5. **Error messages.** No product error text exists in the requirements. Which texts must the API and the form show?
   Until answered, the tests assert the status, the field in error and "nothing saved", not the wording. [1.2, 1.3, 2.1, 3.1]
6. **Form length limits (PROD-1, UI).** If the name field stops typing at 120 characters, is that acceptable in place
   of a message? [2.1]
7. **Default "active" on screen (PROD-1).** "A new product is active unless it says otherwise": on the form, is
   Active ticked by default? [1.4, 2.2]
8. **SKU uniqueness (PROD-2).** Can the SKU be changed on edit? Can the SKU of a deleted product be used again? [3.1]
9. **Accountant deep links (PROD-3).** What must an accountant get when opening the create or edit URL of a product
   directly: a redirect, a "not allowed" page, a read-only form? [5.1]
10. **Delete (AUTH-3, PROD-3).** The screen has no delete (strategy section 6). May a product that is used on
    invoices be deleted? The contract says the invoice lines keep their copy; the requirement is silent. [4.1]
11. **Search and sort (PROD-4).** Letter case in the search (strategy section 6). Does "matches" mean part of the
    name or SKU, the start, or the whole value? How are names with different letter case or accents sorted? [7.1, 7.2]
12. **PROD-4 has no risk in the strategy.** Scenarios 7.1 and 7.2 are proposed as P3. Keep, or move to out of scope? [7.1, 7.2]
13. **Inactive product through the API (PROD-5).** The rule says "on an invoice form". Must the API also refuse a new
    line with an inactive product? No expectation is set until answered.
14. **Inactive product on a draft that is saved again (PROD-5 with INV-3).** INV-3 says saving a draft again takes
    the current price and tax rate of each product. If one of those products is now inactive, is the save allowed,
    refused, or does the line keep its old values? What does the edit form show for that line, since the inactive
    product is not in the choice list? [8.2 stops before any re-save for this reason]
15. **Inactive products in the product list.** Are they listed, to both roles, and marked as inactive?
16. **INV-3 looks recently edited.** The sentence "The form always asks for a product: a line without product exists
    only in the API." is joined to the paragraph differently from the rest of the document. It matters here: a
    free-text line bypasses the product rules entirely. Please confirm this wording with the business. No scenario
    in this plan relies on it.
17. **Strategy R2 "other company".** Proving that another company may use the same SKU would normally mean writing
    a product in Globex, but the strategy says Globex is only read. Scenario 3.2 stays read-only for Globex (see
    its data note). Please confirm this approach.

Observation for the human (not a question for the business): the existing test "an invoice cannot use a customer or
product of another company" in `tests/api/authorization.api.spec.ts` only sends a foreign customer with an own
product. The foreign product case is not tested. Scenario 6.3 plans it; the existing test is not changed by this plan.

## Acceptance criteria

| Id   | Rule   | Criterion                                                                                    |
| ---- | ------ | -------------------------------------------------------------------------------------------- |
| AC1  | PROD-1 | A SKU has 3 to 20 characters, only capital letters, digits and dashes.                       |
| AC2  | PROD-1 | A name has at most 120 characters.                                                           |
| AC3  | PROD-1 | A unit price is not negative and has at most 2 decimals.                                     |
| AC4  | PROD-1 | A tax rate is between 0 and 100.                                                             |
| AC5  | PROD-1 | A new product is active unless the request says otherwise.                                   |
| AC6  | PROD-1 | An invalid product is not saved, on create and on edit (strategy R1).                        |
| AC7  | PROD-2 | A SKU is used only once per company, on create and on edit.                                  |
| AC8  | PROD-2 | The same SKU may exist in another company ("per company").                                   |
| AC9  | PROD-3 | An admin creates, edits and deletes a product.                                               |
| AC10 | PROD-3 | An accountant cannot create, edit or delete a product (AUTH-3), and can read the list.       |
| AC11 | PROD-3 | On screen, an accountant sees the product list without the actions.                          |
| AC12 | AUTH-4 | The products of another company answer "not found" and never appear in lists or on invoices. |
| AC13 | PROD-4 | The list shows ten products per page, sorted by name.                                        |
| AC14 | PROD-4 | Search matches the name and the SKU.                                                         |
| AC15 | PROD-5 | Only active products can be chosen on an invoice form.                                       |
| AC16 | PROD-5 | An inactive product stays on the invoices that already use it.                               |

## Risks

From the strategy, with the risks this plan adds. Priority from `.claude/skills/test-plan/risk-matrix.md`.

| #   | Risk                                                                          | Impact | Likelihood | Priority | Source                                            |
| --- | ----------------------------------------------------------------------------- | ------ | ---------- | -------- | ------------------------------------------------- |
| R1  | An invalid price, tax rate or SKU is saved (PROD-1)                           | High   | High       | P1       | strategy                                          |
| R2  | Two products of one company share a SKU (PROD-2)                              | Medium | Medium     | P2       | strategy                                          |
| R3  | An accountant creates, edits or deletes a product (PROD-3, AUTH-3)            | High   | Medium     | P1       | strategy                                          |
| R4  | An inactive product is offered on a new invoice (PROD-5)                      | Medium | Medium     | P2       | strategy                                          |
| R5  | A company reads, changes or uses another company's product (AUTH-4)           | High   | Medium     | P1       | added (strategy section 4 names the Globex check) |
| R6  | Deactivating a product changes or removes lines of existing invoices (PROD-5) | Medium | Medium     | P2       | added, proposal                                   |
| R7  | The list pages, sorts or searches wrongly (PROD-4)                            | Low    | Medium     | P3       | added, proposal                                   |

Why: R1 is money (the price and the rate go straight onto invoice lines) and has many inputs. R3 and R5 are
permissions and tenant isolation, always high impact. R6 touches invoices already sent to customers, but the line
keeps its own copy of the price (INV-3), so the likelihood is medium. R7 is a misleading list with an easy workaround.

## Scenarios

**Seed:** `tests/e2e/seed.spec.ts`. Every scenario creates its own product through the API with `buildProduct()`
(unique SKU) and writes to Acme only. Umbrella is read only. Globex is only read, for isolation.

### 1. Product rules on the API (PROD-1) - api-testing-engineer

#### 1.1 A product with every field at a valid limit is saved as sent

- Priority: P1 (impact: high, money. Likelihood: high, many inputs). Risk R1
- Level: API
- Type: boundary (positive)
- Covers: AC1, AC2, AC3, AC4, AC6
- Data: one product per row, `buildProduct()` with one field overridden

**Steps:** POST `/api/products` as the Acme admin, one data-driven test per row:

| Field     | Value                                     | Why                         |
| --------- | ----------------------------------------- | --------------------------- |
| sku       | 3 characters, e.g. capitals and a digit   | minimum length              |
| sku       | 20 characters with capitals, digits, dash | maximum length, every class |
| name      | 120 characters                            | maximum length              |
| unitPrice | 0                                         | "not negative" includes 0   |
| unitPrice | 0.01 and 24.50                            | 2 decimals                  |
| taxRate   | 0                                         | lower limit (question 1)    |
| taxRate   | 100                                       | upper limit (question 1)    |
| taxRate   | 5.5                                       | a decimal rate, as the seed |

**Expected:**

- 201, and the answer and a following GET return exactly the values sent (no rounding of price or rate).
- The tax rate 0 and 100 rows are asserted only once question 1 is answered.

#### 1.2 A product with an invalid field is refused and nothing is saved

- Priority: P1. Risk R1. Negative twin of 1.1
- Level: API
- Type: negative and boundary
- Covers: AC1, AC2, AC3, AC4, AC6
- Data: `buildProduct()` with one field overridden per row

**Steps:** POST `/api/products` as the Acme admin, one data-driven test per row:

| Field     | Value                                      | Why                        |
| --------- | ------------------------------------------ | -------------------------- |
| sku       | 2 characters / 21 characters               | just outside the length    |
| sku       | lower-case letters                         | capitals only (question 4) |
| sku       | contains a space, an underscore, an accent | characters outside the set |
| sku       | empty / missing                            | no SKU                     |
| name      | 121 characters                             | just over the maximum      |
| unitPrice | -0.01                                      | just below 0               |
| unitPrice | 10.005                                     | 3 decimals (question 2)    |
| unitPrice | missing / a string such as "ten"           | missing, wrong type        |
| taxRate   | -0.01 / 100.01                             | just outside 0 to 100      |
| taxRate   | missing / a string                         | missing, wrong type        |

**Expected:**

- 400, an `application/problem+json` answer whose `errors` names the field in error (wording: question 5).
- A search by the SKU sent returns no product: nothing was saved.
- Empty or blank name is added as a row only if question 3 says a name is required.

#### 1.3 An edit with an invalid field is refused and the product is unchanged

- Priority: P1 (impact: high, a valid price could be replaced by an invalid one. Likelihood: medium, edit
  validation is often a separate path). Risk R1
- Level: API
- Type: negative
- Covers: AC3, AC4, AC1, AC6
- Data: one product from `buildProduct()`

**Steps:** PUT the product with, one at a time: a negative price, a price with 3 decimals, a tax rate of 100.01,
a SKU of 2 characters.

**Expected:**

- 400 with the field in error each time.
- A GET afterwards returns the product exactly as created.
- Positive twin: the valid edit of scenario 4.1.

#### 1.4 A new product is active unless the request says otherwise

- Priority: P2 (impact: medium, a wrong default hides a product from the invoice form or offers a withdrawn one.
  Likelihood: medium). Risk R4
- Level: API
- Type: positive
- Covers: AC5
- Data: two products from `buildProduct()`, one without the `active` field, one with `active: false`

**Expected:**

- The product sent without `active` comes back with `active: true`.
- The product sent with `active: false` comes back with `active: false`.

### 2. Product form (PROD-1) - test-automation-engineer

#### 2.1 The product form shows one message per invalid field and saves nothing

- Priority: P1 (strategy R1; the strategy asks for one message per field in the browser)
- Level: UI with API check
- Type: negative
- Covers: AC1, AC2, AC3, AC4, AC6
- Data: a unique SKU from the factory, kept invalid

**Steps:**

1. As the Acme admin, open the new product form.
2. Enter a SKU of 2 characters, a name of 121 characters, a price of -1 and a tax rate of 101. Save.

**Expected:**

- One message is shown next to each of the four fields (wording: question 5; name length: question 6).
- The user stays on the form.
- The API returns no product with that SKU.

#### 2.2 An admin creates a product through the form

- Priority: P1. Positive twin of 2.1 and of 5.1
- Level: UI with API check
- Type: positive
- Covers: AC9, AC5, AC1 to AC4
- Data: values from `buildProduct()`, price with 2 decimals (for example 24.50) and a decimal rate (5.5)

**Steps:**

1. As the Acme admin, open the product list. The "new product" action is offered.
2. Create the product through the form and save.

**Expected:**

- A confirmation, and the list (searched by the SKU) shows the product with its name, price and rate.
- The row offers the edit action.
- The API returns the product with the values entered and `active: true` (question 7 for the default on screen).

### 3. SKU once per company (PROD-2) - api-testing-engineer

#### 3.1 A SKU already used in the company is refused on create and on edit

- Priority: P2 (strategy R2: impact medium, likelihood medium)
- Level: API
- Type: negative
- Covers: AC7
- Data: two products from `buildProduct()`

**Steps:**

1. POST a third product with the SKU of the first.
2. PUT the second product with the SKU of the first.

**Expected:**

- Both answer 400 with an error on `sku` (wording: question 5).
- A search by that SKU returns exactly one product, the first one. The second keeps its own SKU.

#### 3.2 Another company may use the same SKU

- Priority: P2. Positive twin of 3.1
- Level: API
- Type: positive
- Covers: AC8
- Data: read-only for Globex. Preferred: a SKU that exists in both the Acme and the Globex seed, read through the
  API (no write at all). If no such SKU exists: read a Globex seed SKU as the Globex admin and create an Acme
  product with that SKU. This second option fails if the same run repeats the test without a reset (question 17).

**Expected:**

- The Acme product with that SKU exists (201 on create, or found by search) while Globex still has its own.
- Each company's search by that SKU returns exactly one product, its own.

### 4. Roles on the API (PROD-3, AUTH-3) - api-testing-engineer

#### 4.1 An admin can create, edit and delete a product

- Priority: P1 (impact: high, permissions. Likelihood: medium). Risk R3
- Level: API
- Type: positive
- Covers: AC9
- Data: one product from `buildProduct()`

**Steps:** As the Acme admin: POST, then PUT with a new name, price, rate and `active: false`, then DELETE.

**Expected:**

- 201, then 200 with every changed value, then 204. A GET afterwards answers 404.
- Deleting a product used on invoices is not tested until question 10 is answered.

#### 4.2 An accountant cannot create, edit, deactivate or delete a product, and nothing changes

- Priority: P1. Risk R3. Negative twin of 4.1
- Level: API
- Type: negative
- Covers: AC10
- Data: one product from `buildProduct()`, created by the admin
- Already automated in part: `tests/api/authorization.api.spec.ts`, "an accountant can read products but not
  create, change or delete them" checks the read (200) and the three 403 answers.
- Gap to add: after each refusal, the product is unchanged and still exists, and the refused POST created nothing
  (search by its SKU returns 0). Add a PUT that only sets `active: false`. Add a check that the accountant can read
  the list (GET `/api/products` 200).

### 5. Roles on screen (PROD-3) - test-automation-engineer

#### 5.1 An accountant sees the product list without create or edit actions

- Priority: P1 (strategy R3, browser: "accountant sees no actions")
- Level: UI with API setup
- Type: negative
- Covers: AC11
- Data: one product from `buildProduct()`, created by the admin through the API

**Steps:**

1. Signed in as the Acme accountant, open the product list and search the SKU.

**Expected:**

- The list shows the product.
- No "new product" action, and no edit (or delete) action on the row.
- Positive twin: scenario 2.2 (the admin sees the actions).
- Opening the create or edit URL directly: not asserted until question 9 is answered.

### 6. Tenant isolation (AUTH-4) - api-testing-engineer

#### 6.1 Another company cannot read, edit or delete an Acme product

- Priority: P1 (impact: high, data of another company. Likelihood: medium). Risk R5
- Level: API
- Type: negative
- Covers: AC12
- Data: one product from `buildProduct()`, created by the Acme admin

**Steps:** As the Globex admin: GET, PUT (new price) and DELETE the Acme product.

**Expected:**

- All three answer 404 ("not found", AUTH-4), not 403.
- The Acme admin still reads the product, unchanged (positive twin in the same test).

#### 6.2 Lists and search only return the products of the own company

- Priority: P1. Risk R5
- Level: API
- Type: negative
- Covers: AC12
- Data: one product from `buildProduct()`, created by the Acme admin

**Expected:**

- Searching its SKU and its name as the Globex admin returns 0 products.
- The same searches as the Acme admin return exactly 1 (positive twin).

#### 6.3 An invoice cannot use a product of another company

- Priority: P1 (impact: high, another company's price on our invoice). Risk R5
- Level: API
- Type: negative
- Covers: AC12
- Data: a new Acme customer; the id of a Globex seed product, read as the Globex admin (no write to Globex)

**Steps:** As the Acme admin, POST an invoice for the Acme customer with one line using the Globex product id.

**Expected:**

- 400 with an error on `lines[0].productId` saying the product was not found (AUTH-4: "not found").
- No invoice is created for the customer.
- Positive twin: invoices with own products are already covered in `tests/api/invoices.api.spec.ts`.

### 7. List, sort and search (PROD-4) - api-testing-engineer. Proposed, not in the strategy (question 12)

#### 7.1 The list gives ten products per page, sorted by name

- Priority: P3 (impact: low, likelihood: medium). Risk R7
- Level: API
- Type: boundary
- Covers: AC13
- Data: Umbrella, read only, 12 products (`stableCompany.products`)

**Expected:**

- Without a size parameter: page 0 has 10 products, page 1 has 2, 2 pages, 12 in total, no product on both pages.
- The names across both pages are in name order (exact collation: question 11).

#### 7.2 Search finds a product by its name and by its SKU

- Priority: P3. Risk R7
- Level: API
- Type: positive and negative
- Covers: AC14
- Data: one product from `buildProduct()` in Acme

**Expected:**

- Searching the full name returns it. Searching the full SKU returns it.
- A search for a unique term that matches neither returns 0.
- Part of a name or SKU, and letter case: not asserted until question 11 is answered.

### 8. Inactive products (PROD-5)

#### 8.1 An inactive product is not offered on the invoice form - test-automation-engineer

- Priority: P2 (strategy R4: impact medium, likelihood medium)
- Level: UI with API setup
- Type: negative, with its positive in the same test
- Covers: AC15
- Data: two products from `buildProduct()` with distinct names, one active, one with `active: false`

**Steps:**

1. As the Acme admin, open the new invoice form and look at the product choices of line 1.

**Expected:**

- The active product is offered.
- The inactive product is not offered.

#### 8.2 A product made inactive stays on the invoice that already uses it - api-testing-engineer. Proposed, outside the strategy's level table

- Priority: P2 (impact: medium, an invoice could lose or change a line. Likelihood: medium). Risk R6
- Level: API
- Type: positive
- Covers: AC16
- Data: a new customer, one product from `buildProduct()`, a draft invoice using it; a second invoice moved to SENT

**Steps:**

1. As the Acme admin, set the product to `active: false` (PUT).
2. GET both invoices. Do not save the draft again (question 14).

**Expected:**

- Each invoice still has its line with the product id, description, price and tax rate it had before.
- Subtotal, tax and total are unchanged.

## Traceability

| Criterion | Scenarios               |
| --------- | ----------------------- |
| AC1       | 1.1, 1.2, 1.3, 2.1, 2.2 |
| AC2       | 1.1, 1.2, 2.1, 2.2      |
| AC3       | 1.1, 1.2, 1.3, 2.1, 2.2 |
| AC4       | 1.1, 1.2, 1.3, 2.1, 2.2 |
| AC5       | 1.4, 2.2                |
| AC6       | 1.1, 1.2, 1.3, 2.1      |
| AC7       | 3.1                     |
| AC8       | 3.2                     |
| AC9       | 4.1, 2.2                |
| AC10      | 4.2 (partly existing)   |
| AC11      | 5.1                     |
| AC12      | 6.1, 6.2, 6.3           |
| AC13      | 7.1 (proposed)          |
| AC14      | 7.2 (proposed)          |
| AC15      | 8.1                     |
| AC16      | 8.2 (proposed)          |

## Summary

| Rule           | API                    | UI           | Total |
| -------------- | ---------------------- | ------------ | ----- |
| PROD-1         | 4 (1.1, 1.2, 1.3, 1.4) | 2 (2.1, 2.2) | 6     |
| PROD-2         | 2 (3.1, 3.2)           | 0            | 2     |
| PROD-3         | 2 (4.1, 4.2)           | 1 (5.1)      | 3     |
| AUTH-4 (prod.) | 3 (6.1, 6.2, 6.3)      | 0            | 3     |
| PROD-4         | 2 (7.1, 7.2), proposed | 0            | 2     |
| PROD-5         | 1 (8.2), proposed      | 1 (8.1)      | 2     |
| Total          | 14                     | 4            | 18    |

By priority: P1 11 (1.1, 1.2, 1.3, 2.1, 2.2, 4.1, 4.2, 5.1, 6.1, 6.2, 6.3), P2 5 (1.4, 3.1, 3.2, 8.1, 8.2),
P3 2 (7.1, 7.2). P1 runs on every pull request (smoke), the rest nightly.

Negative twins of P1: 1.1/1.2, 1.3/4.1, 2.1/2.2, 4.1/4.2, 5.1/2.2, 6.1 and 6.2 carry their own-company positive,
6.3 has its positive in the existing invoice tests.

## Prerequisites (framework)

- `src/pages/products.page.ts`: the product list (rows, search, pagination, "new product" action, row actions),
  and a `productsPage` fixture in `src/fixtures/test.ts`.
- `src/pages/product-form.page.ts`: SKU, name, unit price, tax rate, active, save, and the message of each field,
  with a `productForm` fixture.
- `src/pages/invoice-form.page.ts`: a locator for the product choices of a line, like `customerOptions`.
- `src/api/api-client.ts` (optional): typed `getProduct`, `updateProduct`, `deleteProduct`. The raw methods suffice.
- `src/data/factories.ts`: a way to build a unique SKU of an exact length (3 and 20 characters). A 3-character SKU
  cannot be guaranteed unique in parallel; propose random capitals and digits and accept the small collision risk
  after each reset, or test the 3-character limit on a single serial test. The human decides.
- A known Globex seed product (SKU and id) for 3.2 and 6.3, read at run time through the API, not hard coded.

## Proposed work split (not started)

- API scenarios 1.1 to 1.4, 3.1, 3.2, 4.1, 4.2, 6.1 to 6.3, 7.1, 7.2, 8.2: api-testing-engineer.
- UI scenarios 2.1, 2.2, 5.1, 8.1 and the page objects: test-automation-engineer.
- Review of both: test-quality-reviewer (never the author of the code).
- Any failure: failure-diagnosis-agent before anyone changes a test. A failure that shows an application defect is
  reported with `/bug-report`, the test is not loosened.

## Out of scope

- Delete on screen: the screen has no delete; question for the product owner (strategy section 6).
- Letter case in the product search (strategy section 6, question 11).
- The product list on screen (ten rows, sort, search box): proven at the API level by 7.1 and 7.2 if kept; the
  screen only binds the answer. Low risk.
- Accessibility and visual checks of the product pages: the strategy assigns none to R1 to R4.
- Price snapshot on invoices when a product price changes (INV-3): already automated in
  `tests/api/invoices.api.spec.ts`, "an invoice keeps its price when the product price changes later".
- Re-saving a draft that uses an inactive product, and an inactive product on a new line through the API: waiting
  for questions 13 and 14.
