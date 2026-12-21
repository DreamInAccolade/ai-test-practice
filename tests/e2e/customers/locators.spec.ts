import { expect, test } from '../../../src/fixtures/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('accountant@umbrella.test');
  await page.getByLabel('Password').fill('Invoice!Lab1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Customers' }).click();
});

test('find one row of the table and act inside it', async ({ page }) => {
  const table = page.getByRole('table', { name: 'Customers' });
  const row = table
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name: 'Bluepeak Media', exact: true }) });

  await expect(row).toContainText('billing@bluepeak-media.example');
  await row.getByRole('link', { name: 'Edit Bluepeak Media' }).click();

  await expect(page.getByRole('heading', { name: 'Edit customer' })).toBeVisible();
  await expect(page.getByLabel('Name')).toHaveValue('Bluepeak Media');
});

test('the list shows ten customers and the total', async ({ page }) => {
  const rows = page
    .getByRole('table', { name: 'Customers' })
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader') });

  await expect(rows).toHaveCount(10);
  await expect(page.getByTestId('total-count')).toHaveText('23 customers');
  await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
});

test('search waits for the list by itself', async ({ page }) => {
  await page.getByRole('searchbox', { name: 'Search customers' }).fill('Lisbon');

  const rows = page.getByRole('table', { name: 'Customers' }).getByRole('row').filter({ hasText: 'Lisbon' });
  await expect(rows).toHaveCount(3);
  await expect(page.getByTestId('total-count')).toHaveText('3 customers');
});
