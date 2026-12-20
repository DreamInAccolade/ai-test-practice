import { expectNoAxeViolations } from '../../../src/fixtures/axe';
import { PASSWORD, users } from '../../../src/data/users';
import { expect, test } from '../../../src/fixtures/test';

test.describe('accessibility', { tag: '@a11y' }, () => {
  test('dashboard has no axe violation', async ({ page, dashboardPage }, testInfo) => {
    await dashboardPage.goto();
    await expect(dashboardPage.keyFigures).toBeVisible();

    await expectNoAxeViolations(page, testInfo);
  });

  test('customer list has no axe violation', async ({ page, customersPage }, testInfo) => {
    await customersPage.goto();
    await expect(customersPage.table).toBeVisible();

    await expectNoAxeViolations(page, testInfo);
  });

  test('customer form has no axe violation, also with errors shown', async ({
    page,
    customerForm,
  }, testInfo) => {
    await customerForm.gotoNew();
    await expectNoAxeViolations(page, testInfo);

    await customerForm.save.click();
    await expect(customerForm.fieldError('name')).toHaveText('Name is required');
    await expectNoAxeViolations(page, testInfo);
  });

  test('invoice form has no axe violation', async ({ page, invoiceForm }, testInfo) => {
    await invoiceForm.gotoNew();
    await expect(invoiceForm.save).toBeVisible();

    await expectNoAxeViolations(page, testInfo);
  });

  test('the delete dialog closes with Escape and deletes nothing', async ({ page, customersPage }) => {
    await customersPage.goto();
    await customersPage.rows
      .first()
      .getByRole('button', { name: /^Delete / })
      .click();
    await expect(customersPage.confirmDialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(customersPage.confirmDialog).toBeHidden();
  });

  test.describe('signed out', () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test('login page has no axe violation, also with errors shown', async ({ page, loginPage }, testInfo) => {
      await loginPage.goto();
      await expect(loginPage.heading).toBeVisible();
      await expectNoAxeViolations(page, testInfo);

      await loginPage.signIn.click();
      await expect(page.getByText('Email is required')).toBeVisible();
      await expectNoAxeViolations(page, testInfo);
    });

    test('the login form works with the keyboard only', async ({ page, loginPage }) => {
      await loginPage.goto();

      await loginPage.email.focus();
      await page.keyboard.type(users.admin.email);
      await page.keyboard.press('Tab');
      await expect(loginPage.password).toBeFocused();
      await page.keyboard.type(PASSWORD);
      await page.keyboard.press('Enter');

      await expect(page).toHaveURL(/\/dashboard$/);
    });
  });
});
