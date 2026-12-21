import { Locator, Page } from '@playwright/test';
import { Pagination } from './pagination';

export class CustomersPage {
  readonly heading: Locator;
  readonly search: Locator;
  readonly newCustomer: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly error: Locator;
  readonly pagination: Pagination;
  readonly confirmDialog: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Customers', level: 1 });
    this.search = page.getByRole('searchbox', { name: 'Search customers' });
    this.newCustomer = page.getByRole('link', { name: 'New customer' });
    this.table = page.getByRole('table', { name: 'Customers' });
    // Skip the header row: body rows are the ones that have a row header cell.
    this.rows = this.table.getByRole('row').filter({ has: page.getByRole('rowheader') });
    this.emptyMessage = page.getByText('No customers match your search.');
    this.error = page.getByRole('alert');
    this.pagination = new Pagination(page.getByRole('main'));
    this.confirmDialog = page.getByRole('dialog');
  }

  async goto(): Promise<void> {
    await this.page.goto('/customers');
  }

  row(name: string): Locator {
    return this.table
      .getByRole('row')
      .filter({ has: this.page.getByRole('rowheader', { name, exact: true }) });
  }

  /** Types in the search box and waits until the list answers this exact search. */
  async searchFor(text: string): Promise<void> {
    const answered = this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/customers') &&
        new URL(response.url()).searchParams.get('q') === text &&
        response.request().method() === 'GET',
    );
    await this.search.fill(text);
    await answered;
  }

  async edit(name: string): Promise<void> {
    await this.row(name)
      .getByRole('link', { name: `Edit ${name}` })
      .click();
  }

  deleteButton(name: string): Locator {
    return this.row(name).getByRole('button', { name: `Delete ${name}` });
  }

  async delete(name: string): Promise<void> {
    await this.deleteButton(name).click();
    await this.confirmDialog.getByRole('button', { name: 'Delete' }).click();
  }

  /** The customer names shown on the current page, top to bottom. */
  async names(): Promise<string[]> {
    return this.table.getByRole('rowheader').allTextContents();
  }
}
