import { expect, test } from '../../../src/fixtures/test';
import { buildCustomer } from '../../../src/data/factories';
import { authFile } from '../../../src/data/users';

// Project 2: customer management. Tests create their own data in the sandbox company (Acme).

test(
  'create a customer with the form',
  { tag: '@smoke' },
  async ({ customersPage, customerForm, nav, page }) => {
    const customer = buildCustomer();
    await customersPage.goto();
    await customersPage.newCustomer.click();

    await customerForm.fill(customer);
    await customerForm.save.click();

    await expect(nav.toast).toHaveText(`Customer ${customer.name} created`);
    await expect(page).toHaveURL(/\/customers$/);
    await customersPage.searchFor(customer.name);
    await expect(customersPage.row(customer.name)).toContainText(customer.email);
    await expect(customersPage.row(customer.name)).toContainText('Paris');
  },
);

test('the form explains each invalid field', async ({ customerForm }) => {
  await customerForm.gotoNew();

  await customerForm.fill({ email: 'not-an-email', vatNumber: '123' });
  await customerForm.save.click();

  await expect(customerForm.fieldError('name')).toHaveText('Name is required');
  await expect(customerForm.fieldError('email')).toHaveText('Enter a valid email');
  await expect(customerForm.fieldError('vat')).toHaveText('VAT number looks like FR12345678901');
});

test('an email that already exists is refused by the server', async ({ api, customerForm, page }) => {
  const existing = await api.createCustomer(buildCustomer());
  await customerForm.gotoNew();

  await customerForm.fill(buildCustomer({ email: existing.email }));
  await customerForm.save.click();

  await expect(customerForm.fieldError('email')).toHaveText('A customer with this email already exists');
  await expect(page).toHaveURL(/\/customers\/new$/);
});

test('edit a customer', async ({ api, customersPage, customerForm, nav }) => {
  const customer = await api.createCustomer(buildCustomer({ city: 'Lyon' }));
  await customersPage.goto();
  await customersPage.searchFor(customer.name);
  await customersPage.edit(customer.name);

  await expect(customerForm.name).toHaveValue(customer.name);
  await customerForm.fill({ city: 'Marseille' });
  await customerForm.save.click();

  await expect(nav.toast).toHaveText(`Customer ${customer.name} updated`);
  await customersPage.searchFor(customer.name);
  await expect(customersPage.row(customer.name)).toContainText('Marseille');
});

test('an admin deletes a customer after confirming', async ({ api, customersPage, nav }) => {
  const customer = await api.createCustomer(buildCustomer());
  await customersPage.goto();
  await customersPage.searchFor(customer.name);

  await customersPage.deleteButton(customer.name).click();
  await expect(customersPage.confirmDialog).toContainText(`Delete ${customer.name}?`);
  await customersPage.confirmDialog.getByRole('button', { name: 'Delete' }).click();

  await expect(nav.toast).toHaveText(`Customer ${customer.name} deleted`);
  await expect(customersPage.emptyMessage).toBeVisible();
  // Do not trust the screen alone: ask the API too.
  expect((await api.findCustomers(customer.name)).totalElements).toBe(0);
});

test('cancel keeps the customer', async ({ api, customersPage }) => {
  const customer = await api.createCustomer(buildCustomer());
  await customersPage.goto();
  await customersPage.searchFor(customer.name);

  await customersPage.deleteButton(customer.name).click();
  await customersPage.confirmDialog.getByRole('button', { name: 'Cancel' }).click();

  await expect(customersPage.confirmDialog).toBeHidden();
  await expect(customersPage.row(customer.name)).toBeVisible();
});

test('a customer with invoices cannot be deleted', async ({ api, customersPage }) => {
  const customer = await api.createCustomer(buildCustomer());
  const [product] = (await api.findProducts('CONS-HOUR')).content;
  await api.createInvoice({
    customerId: customer.id,
    issueDate: '2026-01-10',
    dueDate: '2026-02-09',
    lines: [{ productId: product!.id, quantity: 1 }],
  });
  await customersPage.goto();
  await customersPage.searchFor(customer.name);

  await customersPage.delete(customer.name);

  await expect(customersPage.error).toHaveText('This customer has invoices and cannot be deleted.');
  await expect(customersPage.row(customer.name)).toBeVisible();
});

test.describe('as an accountant', () => {
  test.use({ storageState: authFile('accountant') });

  test('there is no delete action', async ({ api, customersPage }) => {
    const customer = await api.createCustomer(buildCustomer());
    await customersPage.goto();
    await customersPage.searchFor(customer.name);

    await expect(
      customersPage.row(customer.name).getByRole('link', { name: `Edit ${customer.name}` }),
    ).toBeVisible();
    await expect(customersPage.deleteButton(customer.name)).toBeHidden();
  });
});
