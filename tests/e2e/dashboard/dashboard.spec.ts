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
