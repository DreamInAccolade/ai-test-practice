import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="pagination" aria-label="Pagination">
      <p class="pagination-total" data-testid="total-count">{{ total() }} {{ total() === 1 ? singular() : plural() }}</p>
      <div class="pagination-controls">
        <button type="button" class="btn" [disabled]="page() <= 0" (click)="pageChange.emit(page() - 1)">
          Previous
        </button>
        <span aria-current="page" data-testid="current-page">Page {{ page() + 1 }} of {{ pages() }}</span>
        <button type="button" class="btn" [disabled]="page() >= pages() - 1" (click)="pageChange.emit(page() + 1)">
          Next
        </button>
      </div>
    </nav>
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly total = input.required<number>();
  readonly singular = input('item');
  readonly plural = input('items');
  readonly pageChange = output<number>();
  protected readonly pages = computed(() => Math.max(this.totalPages(), 1));
}
