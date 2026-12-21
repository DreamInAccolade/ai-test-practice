import { expect, test } from '../../../src/fixtures/test';
import { authFile, stableCompany } from '../../../src/data/users';

test.use({ storageState: authFile('stable') });

test('the dashboard shows the key figures of the company', { tag: '@smoke' }, async ({ dashboardPage }) => {
  await dashboardPage.goto();

  await expect(dashboardPage.stat('customers')).toHaveText(String(stableCompany.customers));
  await expect(dashboardPage.stat('invoices')).toHaveText(String(stableCompany.invoices));
  await expect(dashboardPage.stat('paid-revenue')).toHaveText(/^€[\d,]+\.\d{2}$/);
  await expect(dashboardPage.recentInvoices.getByRole('link')).toHaveCount(5);
});

test('the figures on screen match the API', async ({ dashboardPage, apiAs }) => {
  const api = await apiAs('stable');
  const expected = (await (await api.get('/api/dashboard')).json()) as {
    paidRevenue: number;
    overdue: number;
  };
  const euro = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });

  await dashboardPage.goto();

  await expect(dashboardPage.stat('paid-revenue')).toHaveText(euro.format(expected.paidRevenue));
  await expect(dashboardPage.stat('overdue')).toHaveText(String(expected.overdue));
});

test('a recent invoice opens its detail page', async ({ dashboardPage, invoiceDetail, page }) => {
  await dashboardPage.goto();
  const firstLink = dashboardPage.recentInvoices.getByRole('link').first();
  const number = await firstLink.innerText();

  await firstLink.click();

  await expect(page).toHaveURL(/\/invoices\/\d+$/);
  await expect(invoiceDetail.heading).toHaveText(`Invoice ${number}`);
});
