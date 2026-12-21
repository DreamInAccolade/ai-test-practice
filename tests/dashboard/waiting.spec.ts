import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('accountant@umbrella.test');
  await page.getByLabel('Password').fill('Invoice!Lab1');
  await page.getByRole('button', { name: 'Sign in' }).click();
});

// Three versions of the same check. Run them with the slow dashboard switched on:
//   npm run lab -- on SLOW_DASHBOARD
test('A. no waiting at all', async ({ page }) => {
  // isVisible() answers at once. It does not wait.
  expect(await page.getByTestId('stat-customers').isVisible()).toBe(true);
});

test('B. a fixed sleep', async ({ page }) => {
  await page.waitForTimeout(3000); // three seconds: too long today, too short tomorrow
  expect(await page.getByTestId('stat-customers').isVisible()).toBe(true);
});

test('C. a web-first assertion', async ({ page }) => {
  // Retries until the figure shows, and continues the moment it does.
  await expect(page.getByTestId('stat-customers')).toHaveText('23');
});
