import { Locator, Page } from '@playwright/test';

/** The top bar, present on every page after sign in. A reusable component, not a page. */
export class NavBar {
  readonly accountName: Locator;
  readonly accountRole: Locator;
  readonly signOut: Locator;

  constructor(page: Page) {
    this.accountName = page.getByTestId('account-name');
    this.accountRole = page.getByTestId('account-role');
    this.signOut = page.getByRole('button', { name: 'Sign out' });
  }
}
