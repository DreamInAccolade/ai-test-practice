import { expect, test } from '../../../src/fixtures/test';

// Visual tests run in their own project (npm run test:visual) on the stable company.
// First run on a machine: create the baselines with  npx playwright test --project=visual --update-snapshots
// then LOOK at every image before you commit it. A baseline nobody reviewed protects nothing.
test.describe('visual regression', { tag: '@visual' }, () => {
  test('dashboard key figures', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.keyFigures).toBeVisible();

    await expect(dashboardPage.keyFigures).toHaveScreenshot('dashboard-key-figures.png');
  });

  test('dashboard page, recent invoices masked', async ({ page, dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.recentInvoices).toBeVisible();

    // Invoice numbers contain the year, so that table is masked instead of compared.
    await expect(page).toHaveScreenshot('dashboard.png', {
      fullPage: true,
      mask: [dashboardPage.recentInvoices],
      maxDiffPixelRatio: 0.01,
    });
  });

  test('login page on a phone screen', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      storageState: undefined,
    });
    const page = await context.newPage();
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in to InvoiceLab' })).toBeVisible();

    await expect(page).toHaveScreenshot('login-phone.png');
    await context.close();
  });
});
