import { expect, test } from '@playwright/test';

const PASSWORD = 'Invoice!Lab1';

test.describe('login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('an admin signs in and lands on the dashboard', { tag: '@smoke' }, async ({ page }) => {
    await page.getByLabel('Email').fill('admin@acme.test');
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('account-name')).toHaveText('Alice Admin');
    await expect(page.getByTestId('account-role')).toHaveText('Admin');
  });

  test('a wrong password shows an error and stays on the login page', async ({ page }) => {
    await page.getByLabel('Email').fill('admin@acme.test');
    await page.getByLabel('Password').fill('not-the-password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert')).toHaveText('Invalid email or password.');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('an empty form shows which fields are required', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('a malformed email is refused', async ({ page }) => {
    await page.getByLabel('Email').fill('alice-at-acme');
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByText('Enter a valid email')).toBeVisible();
  });

  test('sign out ends the session', async ({ page }) => {
    await page.getByLabel('Email').fill('admin@acme.test');
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Sign in to InvoiceLab' })).toBeVisible();

    // The real proof: a protected page is closed again.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });
});

test('a protected page redirects a visitor to the login page', async ({ page }) => {
  await page.goto('/customers');

  await expect(page).toHaveURL(/\/login$/);
});
