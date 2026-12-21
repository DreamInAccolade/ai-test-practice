import { expect, test } from '../../../src/fixtures/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('accountant@umbrella.test');
  await page.getByLabel('Password').fill('Invoice!Lab1');
  await page.getByRole('button', { name: 'Sign in' }).click();
});

test('the dashboard shows the key figures of the company', async ({ page }) => {
  // Retries until the figure shows, and continues the moment it does.
  await expect(page.getByTestId('stat-customers')).toHaveText('23');
});
