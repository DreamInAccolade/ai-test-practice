import { Locator, Page } from '@playwright/test';

export class InvoiceDetailPage {
  readonly heading: Locator;
  readonly status: Locator;
  readonly overdueBadge: Locator;
  readonly customer: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly lines: Locator;
  readonly error: Locator;
  private readonly actions: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });
    this.status = page.getByTestId('invoice-status');
    this.overdueBadge = page.getByRole('main').getByText('Overdue', { exact: true });
    this.customer = page.getByTestId('invoice-customer');
    this.subtotal = page.getByTestId('invoice-subtotal');
    this.tax = page.getByTestId('invoice-tax');
    this.total = page.getByTestId('invoice-total');
    this.lines = page
      .getByRole('table', { name: 'Lines' })
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader') });
    this.error = page.getByRole('alert');
    this.actions = page.getByRole('group', { name: 'Invoice actions' });
  }

  async goto(id: number): Promise<void> {
    await this.page.goto(`/invoices/${id}`);
  }

  action(name: 'Edit' | 'Mark as sent' | 'Mark as paid' | 'Cancel invoice' | 'Delete'): Locator {
    return this.actions.getByRole(name === 'Edit' ? 'link' : 'button', { name });
  }
}
