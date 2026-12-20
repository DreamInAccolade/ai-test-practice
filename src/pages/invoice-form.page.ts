import { Locator, Page } from '@playwright/test';

export class InvoiceFormPage {
  readonly customer: Locator;
  readonly issueDate: Locator;
  readonly dueDate: Locator;
  readonly notes: Locator;
  readonly addLine: Locator;
  readonly save: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly error: Locator;

  constructor(private readonly page: Page) {
    this.customer = page.getByLabel('Customer');
    this.issueDate = page.getByLabel('Issue date');
    this.dueDate = page.getByLabel('Due date');
    this.notes = page.getByLabel('Notes');
    this.addLine = page.getByRole('button', { name: 'Add line' });
    this.save = page.getByRole('button', { name: 'Save invoice' });
    this.subtotal = page.getByTestId('form-subtotal');
    this.tax = page.getByTestId('form-tax');
    this.total = page.getByTestId('form-total');
    this.error = page.getByRole('alert');
  }

  async gotoNew(): Promise<void> {
    await this.page.goto('/invoices/new');
  }

  /** One invoice line. Lines are numbered from 1, as the user sees them. */
  line(number: number): { product: Locator; quantity: Locator; total: Locator; remove: Locator } {
    const group = this.page.getByRole('group', { name: `Line ${number}`, exact: true });
    return {
      product: group.getByLabel('Product'),
      quantity: group.getByLabel('Quantity'),
      total: group.getByTestId('line-total'),
      remove: group.getByRole('button', { name: `Remove line ${number}` }),
    };
  }

  async fillLine(number: number, product: string, quantity: number): Promise<void> {
    const line = this.line(number);
    await line.product.selectOption({ label: product });
    await line.quantity.fill(String(quantity));
  }
}
