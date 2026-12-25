import { Locator, Page } from '@playwright/test';
import { Pagination } from './pagination';

/** The product list. The product form opens on the same page: see ProductFormPage. */
export class ProductsPage {
  readonly heading: Locator;
  readonly search: Locator;
  readonly newProduct: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly emptyMessage: Locator;
  readonly error: Locator;
  readonly pagination: Pagination;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Products', level: 1 });
    this.search = page.getByRole('searchbox', { name: 'Search products' });
    this.newProduct = page.getByRole('button', { name: 'New product' });
    this.table = page.getByRole('table', { name: 'Products' });
    // Skip the header row: body rows are the ones that have a row header cell (the product name).
    this.rows = this.table.getByRole('row').filter({ has: page.getByRole('rowheader') });
    this.emptyMessage = page.getByText('No products match your search.');
    this.error = page.getByRole('alert');
    this.pagination = new Pagination(page.getByRole('main'));
  }

  async goto(): Promise<void> {
    await this.page.goto('/products');
  }

  row(name: string): Locator {
    return this.table
      .getByRole('row')
      .filter({ has: this.page.getByRole('rowheader', { name, exact: true }) });
  }

  /** Every button of a row (edit, and delete if the screen ever offers one). */
  rowActions(name: string): Locator {
    return this.row(name).getByRole('button');
  }

  editButton(name: string): Locator {
    return this.row(name).getByRole('button', { name: `Edit ${name}`, exact: true });
  }

  /** Types in the search box and waits until the list answers this exact search. */
  async searchFor(text: string): Promise<void> {
    const answered = this.page.waitForResponse(
      (response) =>
        response.url().includes('/api/products') &&
        new URL(response.url()).searchParams.get('q') === text &&
        response.request().method() === 'GET',
    );
    await this.search.fill(text);
    await answered;
  }
}
