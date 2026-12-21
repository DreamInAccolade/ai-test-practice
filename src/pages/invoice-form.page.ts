import { Locator, Page } from '@playwright/test';

export class InvoiceFormPage {
  readonly customer: Locator;
  readonly customerOptions: Locator;
  readonly customerRequired: Locator;
  readonly productRequired: Locator;
  readonly addLine: Locator;
  readonly save: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly firstLineProduct: Locator;
  readonly firstLineQuantity: Locator;
  readonly firstLineTotal: Locator;
  readonly firstLineRemove: Locator;
  readonly secondLineProduct: Locator;
  readonly secondLineQuantity: Locator;
  readonly secondLineRemove: Locator;

  constructor(private readonly page: Page) {
    this.customer = page.getByLabel('Customer');
    this.customerOptions = this.customer.getByRole('option');
    this.customerRequired = page.getByText('Customer is required');
    this.productRequired = page.getByText('Product is required');
    this.addLine = page.getByRole('button', { name: 'Add line' });
    this.save = page.getByRole('button', { name: 'Save invoice' });
    this.subtotal = page.getByTestId('form-subtotal');
    this.tax = page.getByTestId('form-tax');
    this.total = page.getByTestId('form-total');

    const firstLine = page.getByRole('group', { name: 'Line 1', exact: true });
    this.firstLineProduct = firstLine.getByLabel('Product');
    this.firstLineQuantity = firstLine.getByLabel('Quantity');
    this.firstLineTotal = firstLine.getByTestId('line-total');
    this.firstLineRemove = firstLine.getByRole('button', { name: 'Remove line 1' });

    const secondLine = page.getByRole('group', { name: 'Line 2', exact: true });
    this.secondLineProduct = secondLine.getByLabel('Product');
    this.secondLineQuantity = secondLine.getByLabel('Quantity');
    this.secondLineRemove = secondLine.getByRole('button', { name: 'Remove line 2' });
  }

  async gotoNew(): Promise<void> {
    await this.page.goto('/invoices/new');
  }
}
