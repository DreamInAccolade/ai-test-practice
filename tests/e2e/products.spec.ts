// spec: specs/product-management.md
import { expect, test } from '../../src/fixtures/test';
import { buildProduct, skuCharacters } from '../../src/data/factories';
import { authFile } from '../../src/data/users';

// Browser scenarios of the plan: 2.1, 2.2, 5.1 and 8.1. Rules: PROD-1, PROD-3, PROD-5 in docs/requirements.md.
// The product rules themselves are proven on the API (tests/api/products.api.spec.ts). These tests prove what the
// screen gives the user. Message wording is open question 5 of the plan: the tests check that a message is shown,
// not its text.

// Scenario 2.1. PROD-1: SKU of 3 to 20 characters, name of at most 120, price not negative, rate 0 to 100.
test(
  'the product form shows a message for each invalid field and saves nothing',
  { tag: '@smoke' },
  async ({ api, productsPage, productForm }) => {
    const valid = buildProduct();
    const invalid = { sku: skuCharacters(2), name: valid.name.padEnd(121, 'x'), unitPrice: -1, taxRate: 101 };
    await productsPage.goto();
    await productsPage.newProduct.click();

    await productForm.fill(invalid);
    await productForm.save.click();

    await expect(productForm.fieldError('sku')).not.toBeEmpty();
    await expect(productForm.fieldError('name')).not.toBeEmpty();
    await expect(productForm.fieldError('unitPrice')).not.toBeEmpty();
    await expect(productForm.fieldError('taxRate')).not.toBeEmpty();
    await expect(productForm.form).toBeVisible();
    // Do not trust the screen alone: nothing may have reached the database.
    const found = await api.findProducts(invalid.sku);
    expect(found.content.filter((product) => product.sku === invalid.sku)).toEqual([]);
  },
);

// Scenario 2.2. PROD-3: an admin creates a product. PROD-1: a new product is active unless it says otherwise.
test(
  'an admin creates a product with the form',
  { tag: '@smoke' },
  async ({ api, productsPage, productForm, nav }) => {
    const product = buildProduct({ unitPrice: 24.5, taxRate: 5.5 });
    await productsPage.goto();
    await expect(productsPage.newProduct).toBeVisible();
    await productsPage.newProduct.click();

    // The Active box is left as the form shows it: its default on screen is open question 7.
    await productForm.fill({ sku: product.sku, name: product.name, unitPrice: 24.5, taxRate: 5.5 });
    await productForm.save.click();

    await expect(nav.toast).toContainText(product.name);
    await expect(nav.toast).toContainText('created');
    await expect(productForm.form).toBeHidden();
    await productsPage.searchFor(product.sku);
    const row = productsPage.row(product.name);
    await expect(row).toContainText(product.sku);
    await expect(row).toContainText('€24.50');
    await expect(row).toContainText('5.5%');
    await expect(productsPage.editButton(product.name)).toBeVisible();
    const found = await api.findProducts(product.sku);
    expect(found.content.filter((saved) => saved.sku === product.sku)).toEqual([
      expect.objectContaining({
        sku: product.sku,
        name: product.name,
        unitPrice: 24.5,
        taxRate: 5.5,
        active: true,
      }),
    ]);
  },
);

// Scenario 5.1. PROD-3 and AUTH-3: an accountant sees the list, without the actions.
test.describe('as an accountant', () => {
  test.use({ storageState: authFile('accountant') });

  test(
    'an accountant sees the product list without create or edit actions',
    { tag: '@smoke' },
    async ({ api, productsPage }) => {
      const product = await api.createProduct(buildProduct());
      await productsPage.goto();

      await productsPage.searchFor(product.sku);

      await expect(productsPage.row(product.name)).toContainText(product.sku);
      await expect(productsPage.newProduct).toBeHidden();
      await expect(productsPage.rowActions(product.name)).toHaveCount(0);
      // Opening a create or edit URL directly: open question 9, not asserted.
    },
  );
});

// Scenario 8.1. PROD-5: only active products can be chosen on an invoice form.
test('an inactive product is not offered on the invoice form', async ({ api, invoiceForm }) => {
  const active = await api.createProduct(buildProduct());
  // The same marker in both names keeps them next to each other in the name-sorted choice list.
  const inactive = await api.createProduct(
    buildProduct({ name: `${active.name} (inactive)`, active: false }),
  );
  await invoiceForm.gotoNew();

  // The active product proves the choices are loaded, so the absence below is meaningful.
  await expect(invoiceForm.productOption(1, active.name)).toHaveCount(1);
  await expect(invoiceForm.productOption(1, inactive.name)).toHaveCount(0);
});
