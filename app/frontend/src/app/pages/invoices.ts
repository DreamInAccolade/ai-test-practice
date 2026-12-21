import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { InvoiceSummary, Page } from '../core/models';
import { money, problemOf, statusLabel } from '../shared/format';
import { Pagination } from '../shared/pagination';

@Component({
  selector: 'app-invoices',
  imports: [RouterLink, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <h1>Invoices</h1>
      <a class="btn btn-primary" routerLink="/invoices/new">New invoice</a>
    </div>
    <form class="toolbar" role="search" (submit)="$event.preventDefault()">
      <label for="invoice-search">Search invoices</label>
      <input id="invoice-search" type="search" placeholder="Number or customer"
             [value]="query()" (input)="search($any($event.target).value)" />
      <label for="status-filter">Status</label>
      <select id="status-filter" [value]="status()" (change)="filter($any($event.target).value)">
        <option value="">All</option>
        <option value="DRAFT">Draft</option>
        <option value="SENT">Sent</option>
        <option value="PAID">Paid</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
    </form>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (page(); as p) {
      <div class="card">
        @if (p.content.length === 0) {
          <p class="empty">No invoices match your filters.</p>
        } @else {
          <table aria-label="Invoices">
            <thead>
              <tr>
                <th scope="col">Number</th><th scope="col">Customer</th><th scope="col">Issue date</th>
                <th scope="col">Due date</th><th scope="col">Status</th><th scope="col" class="num">Total</th>
              </tr>
            </thead>
            <tbody>
              @for (invoice of p.content; track invoice.id) {
                <tr>
                  <th scope="row"><a [routerLink]="['/invoices', invoice.id]">{{ invoice.number }}</a></th>
                  <td>{{ invoice.customerName }}</td>
                  <td>{{ invoice.issueDate }}</td>
                  <td>{{ invoice.dueDate }}</td>
                  <td>
                    <span class="badge" [class]="'badge-' + invoice.status.toLowerCase()">{{ statusLabel(invoice.status) }}</span>
                    @if (invoice.overdue) { <span class="badge badge-overdue">Overdue</span> }
                  </td>
                  <td class="num">{{ money(invoice.total) }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
        <app-pagination [page]="p.page" [totalPages]="p.totalPages" [total]="p.totalElements"
                        singular="invoice" plural="invoices" (pageChange)="load($event)" />
      </div>
    } @else if (!error()) {
      <p role="status">Loading invoices…</p>
    }
  `,
})
export class Invoices {
  private readonly api = inject(Api);
  protected readonly page = signal<Page<InvoiceSummary> | null>(null);
  protected readonly query = signal('');
  protected readonly status = signal('');
  protected readonly error = signal('');
  protected readonly money = money;
  protected readonly statusLabel = statusLabel;
  private debounce: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.load(0);
  }

  protected search(value: string): void {
    this.query.set(value);
    clearTimeout(this.debounce);
    this.debounce = setTimeout(() => this.load(0), 300);
  }

  protected filter(status: string): void {
    this.status.set(status);
    this.load(0);
  }

  protected load(pageIndex: number): void {
    this.api.invoices({ q: this.query(), status: this.status(), page: pageIndex, size: 10 }).subscribe({
      next: (p) => {
        this.error.set('');
        this.page.set(p);
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }
}
