import { Locator, Page } from '@playwright/test';
import { ProductData } from '../data/factories';

export type ProductField = 'sku' | 'name' | 'unitPrice' | 'taxRate';

/** The product form. It opens on the product list page, for a new product or to edit one. */
export class ProductFormPage {
  readonly form: Locator;
  readonly sku: Locator;
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly taxRate: Locator;
  readonly active: Locator;
  readonly save: Locator;
  readonly cancel: Locator;

  constructor(page: Page) {
    this.form = page.getByRole('form', { name: /^(New|Edit) product$/ });
    this.sku = this.form.getByLabel('SKU', { exact: true });
    this.name = this.form.getByLabel('Name', { exact: true });
    this.unitPrice = this.form.getByLabel('Unit price (EUR)');
    this.taxRate = this.form.getByLabel('Tax rate (%)');
    this.active = this.form.getByRole('checkbox', { name: 'Active' });
    this.save = this.form.getByRole('button', { name: 'Save product' });
    this.cancel = this.form.getByRole('button', { name: 'Cancel' });
  }

  /** Fills the fields given. Fields left out keep what the form shows. */
  async fill(data: Partial<ProductData>): Promise<void> {
    if (data.sku !== undefined) await this.sku.fill(data.sku);
    if (data.name !== undefined) await this.name.fill(data.name);
    if (data.unitPrice !== undefined) await this.unitPrice.fill(String(data.unitPrice));
    if (data.taxRate !== undefined) await this.taxRate.fill(String(data.taxRate));
    if (data.active !== undefined) await this.active.setChecked(data.active);
  }

  /** The validation message shown under a field. */
  fieldError(field: ProductField): Locator {
    const testId = field === 'name' ? 'product-name-error' : `${field}-error`;
    return this.form.getByTestId(testId);
  }
}
