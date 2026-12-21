import { expect, test } from '../../../src/fixtures/test';

// Mocking the network lets us test states that are hard to produce on demand:
// a server error, an empty company, a slow answer. The real back end is not touched.

test('the dashboard shows an error when the server fails', async ({ dashboardPage, page }) => {
  await page.route('**/api/dashboard', (route) =>
    route.fulfill({
      status: 500,
      contentType: 'application/problem+json',
      json: { status: 500, title: 'Server error', detail: 'The dashboard is not available right now.' },
    }),
  );

  await dashboardPage.goto();

  await expect(dashboardPage.error).toHaveText('The dashboard is not available right now.');
  await expect(dashboardPage.keyFigures).toBeHidden();
});

test('the dashboard shows a loading message while the server is slow', async ({ dashboardPage, page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/dashboard', async (route) => {
    await gate; // hold the answer until the test says so: no sleep, no guess
    await route.continue();
  });

  await dashboardPage.goto();
  await expect(dashboardPage.loading).toBeVisible();

  release();
  await expect(dashboardPage.loading).toBeHidden();
  await expect(dashboardPage.keyFigures).toBeVisible();
});

test('an empty company sees an empty customer list', async ({ customersPage, page }) => {
  await page.route('**/api/customers?*', (route) =>
    route.fulfill({ json: { content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 } }),
  );

  await customersPage.goto();

  await expect(customersPage.emptyMessage).toBeVisible();
  await expect(customersPage.pagination.current).toHaveText('Page 1 of 1');
  await expect(customersPage.pagination.next).toBeDisabled();
});

test('the real answer can be changed on the way: a paid invoice shown as overdue', async ({
  invoicesPage,
  page,
}) => {
  await page.route('**/api/invoices?*', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as { content: { overdue: boolean }[] };
    if (body.content[0]) body.content[0].overdue = true;
    await route.fulfill({ response, json: body });
  });

  await invoicesPage.goto();

  await expect(invoicesPage.rows.first().getByText('Overdue')).toBeVisible();
});
