import { Locator, Page } from '@playwright/test';

export class DashboardPage {
  readonly heading: Locator;
  readonly loading: Locator;
  readonly error: Locator;
  readonly keyFigures: Locator;
  readonly recentInvoices: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Dashboard', level: 1 });
    this.loading = page.getByText('Loading dashboard…');
    this.error = page.getByRole('alert');
    this.keyFigures = page.getByRole('region', { name: 'Key figures' });
    this.recentInvoices = page.getByRole('table', { name: 'Recent invoices' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/dashboard');
  }

  stat(name: 'customers' | 'invoices' | 'paid-revenue' | 'outstanding' | 'overdue'): Locator {
    return this.page.getByTestId(`stat-${name}`);
  }
}
