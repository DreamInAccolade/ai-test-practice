import { expect, test } from '../../../src/fixtures/test';
import { PASSWORD, stableCompany, users } from '../../../src/data/users';

// Read-only tests on the stable company (Umbrella Retail): its 23 customers never change,
// so exact counts are safe to assert even while other tests create data in parallel.
test.beforeEach(async ({ loginPage, customersPage, page }) => {
  await loginPage.goto();
  await loginPage.login(users.stable.email, PASSWORD);
  await expect(page).toHaveURL(/\/dashboard$/);
  await customersPage.goto();
});

test('the list shows ten customers per page, sorted by name', async ({ customersPage }) => {
  await expect(customersPage.rows).toHaveCount(stableCompany.customerPageSize);
  await expect(customersPage.pagination.total).toHaveText(`${stableCompany.customers} customers`);
  await expect(customersPage.pagination.current).toHaveText('Page 1 of 3');
  await expect(customersPage.pagination.previous).toBeDisabled();

  const names = await customersPage.names();
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
});

test('walking through the pages shows every customer exactly once', async ({ customersPage }) => {
  await expect(customersPage.pagination.current).toHaveText('Page 1 of 3');
  const seen = await customersPage.names();

  for (const pageNumber of [2, 3]) {
    await customersPage.pagination.next.click();
    await expect(customersPage.pagination.current).toHaveText(`Page ${pageNumber} of 3`);
    seen.push(...(await customersPage.names()));
  }

  expect(seen).toHaveLength(stableCompany.customers);
  expect(new Set(seen).size, 'no customer may appear on two pages').toBe(stableCompany.customers);
  await expect(customersPage.pagination.next).toBeDisabled();
});

test('search finds customers whatever the letter case', async ({ customersPage }) => {
  const names = customersPage.table.getByRole('rowheader');

  await customersPage.searchFor('northwind');
  // Wait until the list shows the answer: no row is left that does not match.
  await expect(customersPage.rows.filter({ hasNotText: /northwind/i })).toHaveCount(0);
  const lower = await customersPage.names();
  expect(lower.length).toBeGreaterThan(0);

  // Empty the list in between, so the next check cannot pass on the rows of the first search.
  await customersPage.searchFor('zzz-no-such-customer');
  await expect(customersPage.emptyMessage).toBeVisible();

  await customersPage.searchFor('NORTHWIND');
  await expect(names).toHaveText(lower);
});

test('search also matches the city', async ({ customersPage }) => {
  await customersPage.searchFor('Lisbon');

  await expect(customersPage.rows.filter({ hasNotText: 'Lisbon' })).toHaveCount(0);
  await expect(customersPage.rows).not.toHaveCount(0);
});

test('a search without result says so', async ({ customersPage }) => {
  await customersPage.searchFor('zzz-no-such-customer');

  await expect(customersPage.emptyMessage).toBeVisible();
  await expect(customersPage.pagination.total).toHaveText('0 customers');
});
