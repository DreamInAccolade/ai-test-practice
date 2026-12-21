import { expect, test as setup } from '@playwright/test';
import { PASSWORD, UserKey, authFile, users } from '../src/data/users';
import { LoginPage } from '../src/pages/login.page';

// Runs once before the browser and API projects (see "dependencies" in playwright.config.ts).
// These setup tests run in parallel like all the others. That is safe here: the reset reloads the same
// users with the same ids, and a session token stays valid across a reset.
// UI mode does not run this project by default: enable "setup" in its project filter when you need it.

setup('reload the seed data', async ({ request }) => {
  // A deliberate, documented skip: the only one in this repository.
  // eslint-disable-next-line playwright/no-skipped-test
  setup.skip(process.env.LAB_RESET === '0', 'LAB_RESET=0 keeps the current data');
  const response = await request.post('/api/_lab/reset');
  await expect(response, 'InvoiceLab must be running: npm run app:up').toBeOK();
});

// Sign in through the real login page once per role, then save the browser state.
// Every test starts from that saved state instead of logging in again.
const browserUsers: UserKey[] = ['admin', 'accountant', 'stable'];

for (const user of browserUsers) {
  setup(`sign in as ${user}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(users[user].email, PASSWORD);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('account-name')).toHaveText(users[user].name);
    await page.context().storageState({ path: authFile(user) });
  });
}
