import { expect, test } from '@playwright/test';

test('the admin signs in', async ({ page }) => {
  await page.goto('/login');

  await page.getByLabel('Email').fill('admin@acme.test');
  await page.getByLabel('Password').fill('Invoice!Lab1');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});
