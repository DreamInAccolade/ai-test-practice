import { Locator } from '@playwright/test';

/** The pager under every list. Give it the element that contains the list. */
export class Pagination {
  readonly previous: Locator;
  readonly next: Locator;
  readonly current: Locator;
  readonly total: Locator;

  constructor(scope: Locator) {
    const nav = scope.getByRole('navigation', { name: 'Pagination' });
    this.previous = nav.getByRole('button', { name: 'Previous' });
    this.next = nav.getByRole('button', { name: 'Next' });
    this.current = nav.locator('[aria-current="page"]');
    this.total = nav.getByTestId('total-count');
  }
}
