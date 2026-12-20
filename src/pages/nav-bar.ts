import { Locator, Page } from '@playwright/test';

/** The top bar, present on every page after sign in. A reusable component, not a page. */
export class NavBar {
  readonly accountName: Locator;
  readonly accountRole: Locator;
  readonly accountTenant: Locator;
  readonly signOut: Locator;
  readonly toast: Locator;
  private readonly nav: Locator;

  constructor(page: Page) {
    this.nav = page.getByRole('navigation', { name: 'Main' });
    this.accountName = page.getByTestId('account-name');
    this.accountRole = page.getByTestId('account-role');
    this.accountTenant = page.getByTestId('account-tenant');
    this.signOut = page.getByRole('button', { name: 'Sign out' });
    this.toast = page.getByTestId('toast');
  }

  link(name: 'Dashboard' | 'Customers' | 'Products' | 'Invoices'): Locator {
    return this.nav.getByRole('link', { name });
  }
}
