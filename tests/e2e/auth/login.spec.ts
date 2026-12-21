import { expect, test } from '../../../src/fixtures/test';

const PASSWORD = 'Invoice!Lab1';

test.describe('login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'an admin signs in and lands on the dashboard',
    { tag: '@smoke' },
    async ({ loginPage, nav, page }) => {
      await loginPage.login('admin@acme.test', PASSWORD);

      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(nav.accountName).toHaveText('Alice Admin');
      await expect(nav.accountRole).toHaveText('Admin');
    },
  );

  test('a wrong password shows an error and stays on the login page', async ({ loginPage, page }) => {
    await loginPage.login('admin@acme.test', 'not-the-password');

    await expect(loginPage.error).toHaveText('Invalid email or password.');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('an empty form shows which fields are required', async ({ loginPage, page }) => {
    await loginPage.signIn.click();

    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('a malformed email is refused', async ({ loginPage, page }) => {
    await loginPage.email.fill('alice-at-acme');
    await loginPage.password.fill(PASSWORD);
    await loginPage.password.press('Enter');

    await expect(page.getByText('Enter a valid email')).toBeVisible();
  });

  test('sign out ends the session', async ({ loginPage, nav, page }) => {
    await loginPage.login('admin@acme.test', PASSWORD);
    await expect(page).toHaveURL(/\/dashboard$/);

    await nav.signOut.click();
    await expect(loginPage.heading).toBeVisible();

    // The real proof: a protected page is closed again.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });
});

test('a protected page redirects a visitor to the login page', async ({ page }) => {
  await page.goto('/customers');

  await expect(page).toHaveURL(/\/login$/);
});
