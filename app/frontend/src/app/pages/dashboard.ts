import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Lab } from '../core/lab';
import { Dashboard } from '../core/models';
import { money, problemOf, statusLabel } from '../shared/format';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Dashboard</h1>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    } @else if (data(); as d) {
      <section class="cards" [class.cards-shifted]="lab.on('UI_VISUAL')" aria-label="Key figures">
        <article class="card stat"><h2>Customers</h2><p data-testid="stat-customers">{{ d.customers }}</p></article>
        <article class="card stat"><h2>Invoices</h2><p data-testid="stat-invoices">{{ d.invoices }}</p></article>
        <article class="card stat"><h2>Paid revenue</h2><p data-testid="stat-paid-revenue">{{ money(d.paidRevenue) }}</p></article>
        <article class="card stat"><h2>Outstanding</h2><p data-testid="stat-outstanding">{{ money(d.outstanding) }}</p></article>
        <article class="card stat" [class.stat-warning]="d.overdue > 0"><h2>Overdue</h2><p data-testid="stat-overdue">{{ d.overdue }}</p></article>
      </section>
      <section class="card">
        <h2 id="recent-title">Recent invoices</h2>
        <table aria-labelledby="recent-title">
          <thead>
            <tr><th scope="col">Number</th><th scope="col">Customer</th><th scope="col">Status</th><th scope="col" class="num">Total</th></tr>
          </thead>
          <tbody>
            @for (invoice of d.recentInvoices; track invoice.id) {
              <tr>
                <td><a [routerLink]="['/invoices', invoice.id]">{{ invoice.number }}</a></td>
                <td>{{ invoice.customerName }}</td>
                <td><span class="badge" [class]="'badge-' + invoice.status.toLowerCase()">{{ statusLabel(invoice.status) }}</span></td>
                <td class="num">{{ money(invoice.total) }}</td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    } @else {
      <p role="status">Loading dashboard…</p>
    }
  `,
})
export class DashboardPage {
  protected readonly lab = inject(Lab);
  protected readonly data = signal<Dashboard | null>(null);
  protected readonly error = signal('');
  protected readonly money = money;
  protected readonly statusLabel = statusLabel;

  constructor() {
    inject(Api).dashboard().subscribe({
      next: (d) => this.data.set(d),
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }
}
