import { Locator, Page } from '@playwright/test';
import { Pagination } from './pagination';

export class InvoicesPage {
  readonly heading: Locator;
  readonly search: Locator;
  readonly status: Locator;
  readonly newInvoice: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly pagination: Pagination;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Invoices', level: 1 });
    this.search = page.getByRole('searchbox', { name: 'Search invoices' });
    this.status = page.getByLabel('Status');
    this.newInvoice = page.getByRole('link', { name: 'New invoice' });
    this.table = page.getByRole('table', { name: 'Invoices' });
    this.rows = this.table.getByRole('row').filter({ has: page.getByRole('rowheader') });
    this.emptyMessage = page.getByText('No invoices match your filters.');
    this.pagination = new Pagination(page.getByRole('main'));
  }

  async goto(): Promise<void> {
    await this.page.goto('/invoices');
  }

  row(number: string): Locator {
    return this.rows.filter({ has: this.page.getByRole('link', { name: number, exact: true }) });
  }

  overdueBadge(number: string): Locator {
    return this.row(number).getByText('Overdue', { exact: true });
  }

  async filterByStatus(label: 'All' | 'Draft' | 'Sent' | 'Paid' | 'Cancelled'): Promise<void> {
    const answered = this.page.waitForResponse((r) => r.url().includes('/api/invoices') && r.ok());
    await this.status.selectOption({ label });
    await answered;
  }

  async open(number: string): Promise<void> {
    await this.table.getByRole('link', { name: number, exact: true }).click();
  }
}
