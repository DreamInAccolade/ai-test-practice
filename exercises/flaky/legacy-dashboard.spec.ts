import { expect, test } from '../../../src/fixtures/test';

// Two tests "inherited from an old suite", for lecture 7.1. Both pass on a quiet machine.
// Copy this file to tests/e2e/dashboard/ to run it, find out why each test is flaky, and fix it.

test('legacy: the key figures are shown', async ({ page }) => {
  await page.goto('/dashboard');
  await page.waitForTimeout(2000);

  expect(await page.getByRole('region', { name: 'Key figures' }).isVisible()).toBe(true);
});

test('legacy: the company has 45 invoices', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page.getByTestId('stat-invoices')).toHaveText('45');
});
