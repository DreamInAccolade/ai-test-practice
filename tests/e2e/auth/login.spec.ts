import { expect, test } from '../../../src/fixtures/test';
import { PASSWORD, authFile, users } from '../../../src/data/users';

// Project 1: login and authentication suite.
// These tests are about signing in, so they start signed OUT.
test.describe('signed out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'an admin signs in and lands on the dashboard',
    { tag: '@smoke' },
    async ({ loginPage, nav, page }) => {
      await loginPage.login(users.admin.email, PASSWORD);

      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(nav.accountName).toHaveText(users.admin.name);
      await expect(nav.accountRole).toHaveText('Admin');
      await expect(nav.accountTenant).toHaveText(users.admin.tenant);
    },
  );

  test('the email is not case sensitive', async ({ loginPage, nav }) => {
    await loginPage.login(users.accountant.email.toUpperCase(), PASSWORD);

    await expect(nav.accountRole).toHaveText('Accountant');
  });

  test('a wrong password shows an error and stays on the login page', async ({ loginPage, page }) => {
    await loginPage.login(users.admin.email, 'not-the-password');

    await expect(loginPage.error).toHaveText('Invalid email or password.');
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.signIn).toBeEnabled();
  });

  test('an unknown email gets the same error as a wrong password', async ({ loginPage }) => {
    // The message must not reveal whether an account exists.
    await loginPage.login('nobody@acme.test', PASSWORD);

    await expect(loginPage.error).toHaveText('Invalid email or password.');
  });

  test('an empty form shows which fields are required', async ({ loginPage, page }) => {
    await loginPage.signIn.click();

    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
    await expect(loginPage.email).toHaveAttribute('aria-invalid', 'true');
  });

  test('a malformed email is refused before any request is sent', async ({ loginPage, page }) => {
    let loginRequests = 0;
    page.on('request', (request) => {
      if (request.url().includes('/api/auth/login')) loginRequests++;
    });

    // Submitted with the Enter key, as many users do.
    await loginPage.email.fill('alice-at-acme');
    await loginPage.password.fill(PASSWORD);
    await loginPage.password.press('Enter');

    await expect(page.getByText('Enter a valid email')).toBeVisible();
    expect(loginRequests).toBe(0);
  });

  test('a protected page redirects a visitor to the login page', async ({ loginPage, page }) => {
    await page.goto('/customers');

    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.heading).toBeVisible();
  });
});

test.describe('signed in', () => {
  test('sign out ends the session', { tag: '@smoke' }, async ({ dashboardPage, nav, loginPage, page }) => {
    await dashboardPage.goto();
    await nav.signOut.click();
    await expect(loginPage.heading).toBeVisible();

    // The real proof: a protected page is closed again after sign out.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('a signed-in user who opens the login page goes to the dashboard', async ({ dashboardPage, page }) => {
    await page.goto('/login');

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(dashboardPage.heading).toBeVisible();
  });

  test('an invalid session sends the user back to login with a notice', async ({ loginPage, page }) => {
    // Simulate an expired token: every API call answers 401.
    await page.route('**/api/dashboard', (route) => route.fulfill({ status: 401 }));

    await page.goto('/dashboard');

    await expect(page).toHaveURL(/\/login\?expired=1$/);
    await expect(loginPage.notice).toHaveText('Your session has ended. Please sign in again.');
  });
});

test.describe('as an accountant', () => {
  test.use({ storageState: authFile('accountant') });

  test('the top bar shows the accountant role', async ({ dashboardPage, nav }) => {
    await dashboardPage.goto();

    await expect(nav.accountName).toHaveText(users.accountant.name);
    await expect(nav.accountRole).toHaveText('Accountant');
  });
});
