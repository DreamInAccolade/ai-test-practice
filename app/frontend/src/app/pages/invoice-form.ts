import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Api } from '../core/api';
import { Customer, Product } from '../core/models';
import { money, problemOf, today } from '../shared/format';
import { Toast } from '../shared/toast';

interface LineDraft {
  productId: number | null;
  quantity: number;
}

@Component({
  selector: 'app-invoice-form',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ id() ? 'Edit invoice' : 'New invoice' }}</h1>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    <form class="card form form-wide" (submit)="$event.preventDefault(); submit()" novalidate>
      <div class="field">
        <label for="customer">Customer</label>
        <select id="customer" [value]="customerId() ?? ''" (change)="customerId.set(toId($any($event.target).value))" aria-describedby="customer-error">
          <option value="">Choose a customer</option>
          @for (customer of customers(); track customer.id) {
            <option [value]="customer.id" [selected]="customer.id === customerId()">{{ customer.name }}</option>
          }
        </select>
        <p class="field-error" id="customer-error" data-testid="customer-error">{{ errors()['customerId'] }}</p>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="issueDate">Issue date</label>
          <input id="issueDate" type="date" [value]="issueDate()" (input)="issueDate.set($any($event.target).value)" aria-describedby="issueDate-error" />
          <p class="field-error" id="issueDate-error" data-testid="issueDate-error">{{ errors()['issueDate'] }}</p>
        </div>
        <div class="field">
          <label for="dueDate">Due date</label>
          <input id="dueDate" type="date" [value]="dueDate()" (input)="dueDate.set($any($event.target).value)" aria-describedby="dueDate-error" />
          <p class="field-error" id="dueDate-error" data-testid="dueDate-error">{{ errors()['dueDate'] }}</p>
        </div>
      </div>
      <fieldset>
        <legend>Lines</legend>
        <p class="field-error">{{ errors()['lines'] }}</p>
        @for (line of lines(); track $index; let n = $index) {
          <div class="line" role="group" [attr.aria-label]="'Line ' + (n + 1)">
            <div class="field">
              <label [attr.for]="'product-' + n">Product</label>
              <select [id]="'product-' + n" (change)="setLine(n, { productId: toId($any($event.target).value) })">
                <option value="">Choose a product</option>
                @for (product of products(); track product.id) {
                  <option [value]="product.id" [selected]="product.id === line.productId">{{ product.name }}</option>
                }
              </select>
              <p class="field-error">{{ errors()['lines[' + n + '].productId'] }}</p>
            </div>
            <div class="field field-small">
              <label [attr.for]="'quantity-' + n">Quantity</label>
              <input [id]="'quantity-' + n" type="number" step="1" [value]="line.quantity"
                     (input)="setLine(n, { quantity: toNumber($any($event.target).value) })" />
              <p class="field-error">{{ errors()['lines[' + n + '].quantity'] }}</p>
            </div>
            <p class="line-total" data-testid="line-total">{{ money(lineTotal(line)) }}</p>
            <button type="button" class="btn" [attr.aria-label]="'Remove line ' + (n + 1)"
                    [disabled]="lines().length === 1" (click)="removeLine(n)">Remove</button>
          </div>
        }
        <button type="button" class="btn" (click)="addLine()">Add line</button>
      </fieldset>
      <div class="field">
        <label for="notes">Notes</label>
        <textarea id="notes" rows="3" [value]="notes()" (input)="notes.set($any($event.target).value)"></textarea>
      </div>
      <dl class="totals" aria-label="Estimated totals">
        <dt>Subtotal</dt><dd data-testid="form-subtotal">{{ money(totals().net) }}</dd>
        <dt>Tax</dt><dd data-testid="form-tax">{{ money(totals().tax) }}</dd>
        <dt>Total</dt><dd data-testid="form-total" class="total">{{ money(totals().net + totals().tax) }}</dd>
      </dl>
      <div class="form-actions">
        <a class="btn" [routerLink]="id() ? ['/invoices', id()] : ['/invoices']">Cancel</a>
        <button type="submit" class="btn btn-primary" [disabled]="busy()">Save invoice</button>
      </div>
    </form>
  `,
})
export class InvoiceForm implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);
  readonly id = input<string>();
  protected readonly customers = signal<Customer[]>([]);
  protected readonly products = signal<Product[]>([]);
  protected readonly customerId = signal<number | null>(null);
  protected readonly issueDate = signal(today());
  protected readonly dueDate = signal(today(30));
  protected readonly notes = signal('');
  protected readonly lines = signal<LineDraft[]>([{ productId: null, quantity: 1 }]);
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected readonly money = money;

  /** A preview only. The server computes the real totals when the invoice is saved. */
  protected readonly totals = computed(() => {
    let net = 0;
    let tax = 0;
    for (const line of this.lines()) {
      const product = this.products().find((p) => p.id === line.productId);
      if (!product) continue;
      const lineNet = Math.round(product.unitPrice * line.quantity * 100) / 100;
      net += lineNet;
      tax += Math.round(lineNet * product.taxRate + Number.EPSILON) / 100;
    }
    return { net, tax };
  });

  ngOnInit(): void {
    forkJoin({
      // The 100 most recent customers, shown by name. A real application would search as you type.
      customers: this.api.customers({ size: 100, sort: 'id,desc' }),
      products: this.api.products({ size: 100, sort: 'name,asc' }),
    }).subscribe({
      next: ({ customers, products }) => {
        this.customers.set([...customers.content].sort((x, y) => x.name.localeCompare(y.name)));
        this.products.set(products.content.filter((p) => p.active));
        this.loadExisting();
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }

  private loadExisting(): void {
    const id = this.id();
    if (!id) return;
    this.api.invoice(Number(id)).subscribe({
      next: (invoice) => {
        this.customerId.set(invoice.customer.id);
        this.issueDate.set(invoice.issueDate);
        this.dueDate.set(invoice.dueDate);
        this.notes.set(invoice.notes ?? '');
        this.lines.set(invoice.lines.map((l) => ({ productId: l.productId, quantity: l.quantity })));
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }

  protected toId(value: string): number | null {
    return value === '' ? null : Number(value);
  }

  protected toNumber(value: string): number {
    return value === '' ? 0 : Number(value);
  }

  protected lineTotal(line: LineDraft): number {
    const product = this.products().find((p) => p.id === line.productId);
    return product ? product.unitPrice * line.quantity : 0;
  }

  protected setLine(index: number, change: Partial<LineDraft>): void {
    this.lines.update((lines) => lines.map((line, i) => (i === index ? { ...line, ...change } : line)));
  }

  protected addLine(): void {
    this.lines.update((lines) => [...lines, { productId: null, quantity: 1 }]);
  }

  protected removeLine(index: number): void {
    this.lines.update((lines) => lines.filter((_, i) => i !== index));
  }

  protected submit(): void {
    const errors: Record<string, string> = {};
    if (this.customerId() === null) errors['customerId'] = 'Customer is required';
    if (!this.issueDate()) errors['issueDate'] = 'Issue date is required';
    if (!this.dueDate()) errors['dueDate'] = 'Due date is required';
    this.lines().forEach((line, i) => {
      if (line.productId === null) errors[`lines[${i}].productId`] = 'Product is required';
    });
    this.errors.set(errors);
    this.error.set('');
    if (Object.keys(errors).length > 0) return;
    this.busy.set(true);
    const id = this.id() ? Number(this.id()) : null;
    this.api.saveInvoice(id, {
      customerId: this.customerId(), issueDate: this.issueDate(), dueDate: this.dueDate(),
      notes: this.notes(), lines: this.lines(),
    }).subscribe({
      next: (saved) => {
        this.toast.show(`Invoice ${saved.number} ${id === null ? 'created' : 'updated'}`);
        void this.router.navigate(['/invoices', saved.id]);
      },
      error: (e) => {
        this.busy.set(false);
        const problem = problemOf(e);
        if (problem.errors) this.errors.set(problem.errors);
        else this.error.set(problem.detail);
      },
    });
  }
}
