import { expect, test } from '../../src/fixtures/test';

// The seed test of the Playwright agents (planner, generator, healer).
// It gives them a ready page: signed in as the Acme admin, on the dashboard, with our fixtures loaded.
// Generated tests copy these imports, so they use the framework instead of bare Playwright.
test.describe('Seed', () => {
  test('seed', async ({ dashboardPage }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.heading).toBeVisible();
  });
});
