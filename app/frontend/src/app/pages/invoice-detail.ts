import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { Invoice, InvoiceStatus } from '../core/models';
import { money, problemOf, statusLabel } from '../shared/format';
import { Toast } from '../shared/toast';

@Component({
  selector: 'app-invoice-detail',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p><a routerLink="/invoices">Back to invoices</a></p>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (invoice(); as i) {
      <div class="page-head">
        <h1>Invoice {{ i.number }}</h1>
        <p class="status-line">
          <span class="badge" data-testid="invoice-status" [class]="'badge-' + i.status.toLowerCase()">{{ statusLabel(i.status) }}</span>
          @if (i.overdue) { <span class="badge badge-overdue">Overdue</span> }
        </p>
      </div>
      <div class="toolbar" role="group" aria-label="Invoice actions">
        @if (i.status === 'DRAFT') {
          <a class="btn" [routerLink]="['/invoices', i.id, 'edit']">Edit</a>
          <button type="button" class="btn btn-primary" (click)="move('SENT')">Mark as sent</button>
        }
        @if (i.status === 'SENT') {
          <button type="button" class="btn btn-primary" (click)="move('PAID')">Mark as paid</button>
        }
        @if (i.status === 'DRAFT' || i.status === 'SENT') {
          <button type="button" class="btn" (click)="move('CANCELLED')">Cancel invoice</button>
        }
        @if (i.status === 'DRAFT' && auth.isAdmin()) {
          <button type="button" class="btn btn-danger" (click)="remove()">Delete</button>
        }
      </div>
      <section class="card detail-grid" aria-label="Invoice details">
        <dl>
          <dt>Customer</dt><dd data-testid="invoice-customer">{{ i.customer.name }}</dd>
          <dt>Email</dt><dd>{{ i.customer.email }}</dd>
          <dt>Issue date</dt><dd>{{ i.issueDate }}</dd>
          <dt>Due date</dt><dd>{{ i.dueDate }}</dd>
          @if (i.paidDate) { <dt>Paid on</dt><dd>{{ i.paidDate }}</dd> }
          @if (i.notes) { <dt>Notes</dt><dd>{{ i.notes }}</dd> }
        </dl>
      </section>
      <section class="card">
        <h2 id="lines-title">Lines</h2>
        <table aria-labelledby="lines-title">
          <thead>
            <tr>
              <th scope="col">Description</th><th scope="col" class="num">Quantity</th>
              <th scope="col" class="num">Unit price</th><th scope="col" class="num">Tax rate</th>
              <th scope="col" class="num">Net</th><th scope="col" class="num">Tax</th>
            </tr>
          </thead>
          <tbody>
            @for (line of i.lines; track line.id) {
              <tr>
                <th scope="row">{{ line.description }}</th>
                <td class="num">{{ line.quantity }}</td>
                <td class="num">{{ money(line.unitPrice) }}</td>
                <td class="num">{{ line.taxRate }}%</td>
                <td class="num">{{ money(line.lineNet) }}</td>
                <td class="num">{{ money(line.lineTax) }}</td>
              </tr>
            }
          </tbody>
        </table>
        <dl class="totals">
          <dt>Subtotal</dt><dd data-testid="invoice-subtotal">{{ money(i.subtotal) }}</dd>
          <dt>Tax</dt><dd data-testid="invoice-tax">{{ money(i.taxTotal) }}</dd>
          <dt>Total</dt><dd data-testid="invoice-total" class="total">{{ money(i.total) }}</dd>
        </dl>
      </section>
    } @else if (!error()) {
      <p role="status">Loading invoice…</p>
    }
  `,
})
export class InvoiceDetail implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);
  protected readonly auth = inject(Auth);
  readonly id = input.required<string>();
  protected readonly invoice = signal<Invoice | null>(null);
  protected readonly error = signal('');
  protected readonly money = money;
  protected readonly statusLabel = statusLabel;

  ngOnInit(): void {
    this.api.invoice(Number(this.id())).subscribe({
      next: (i) => this.invoice.set(i),
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }

  protected move(status: InvoiceStatus): void {
    this.api.setInvoiceStatus(Number(this.id()), status).subscribe({
      next: (i) => {
        this.error.set('');
        this.invoice.set(i);
        this.toast.show(`Invoice ${i.number} is now ${statusLabel(i.status).toLowerCase()}`);
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }

  protected remove(): void {
    const number = this.invoice()?.number;
    this.api.deleteInvoice(Number(this.id())).subscribe({
      next: () => {
        this.toast.show(`Invoice ${number} deleted`);
        void this.router.navigate(['/invoices']);
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }
}
