import { ChangeDetectionStrategy, Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { Customer, Page } from '../core/models';
import { problemOf } from '../shared/format';
import { Pagination } from '../shared/pagination';
import { Toast } from '../shared/toast';

@Component({
  selector: 'app-customers',
  imports: [RouterLink, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <h1>Customers</h1>
      <a class="btn btn-primary" routerLink="/customers/new">New customer</a>
    </div>
    <form class="toolbar" role="search" (submit)="$event.preventDefault()">
      <label for="customer-search">Search customers</label>
      <input id="customer-search" type="search" placeholder="Name, email or city"
             [value]="query()" (input)="search($any($event.target).value)" />
    </form>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (page(); as p) {
      <div class="card">
        @if (p.content.length === 0) {
          <p class="empty">No customers match your search.</p>
        } @else {
          <table aria-label="Customers">
            <thead>
              <tr>
                <th scope="col">Name</th><th scope="col">Email</th><th scope="col">City</th>
                <th scope="col">Country</th><th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (customer of p.content; track customer.id) {
                <tr>
                  <th scope="row">{{ customer.name }}</th>
                  <td>{{ customer.email }}</td>
                  <td>{{ customer.city }}</td>
                  <td>{{ customer.country }}</td>
                  <td class="actions">
                    <a [routerLink]="['/customers', customer.id, 'edit']" [attr.aria-label]="'Edit ' + customer.name">Edit</a>
                    @if (auth.isAdmin()) {
                      <button type="button" class="link danger" [attr.aria-label]="'Delete ' + customer.name"
                              (click)="askDelete(customer)">Delete</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
        <app-pagination [page]="p.page" [totalPages]="p.totalPages" [total]="p.totalElements"
                        singular="customer" plural="customers" (pageChange)="load($event)" />
      </div>
    } @else if (!error()) {
      <p role="status">Loading customers…</p>
    }
    <dialog #confirm aria-labelledby="confirm-title">
      <h2 id="confirm-title">Delete {{ pending()?.name }}?</h2>
      <p>This cannot be undone.</p>
      <div class="dialog-actions">
        <button type="button" class="btn" (click)="confirm.close()">Cancel</button>
        <button type="button" class="btn btn-danger" (click)="deletePending()">Delete</button>
      </div>
    </dialog>
  `,
})
export class Customers {
  private readonly api = inject(Api);
  private readonly toast = inject(Toast);
  protected readonly auth = inject(Auth);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('confirm');
  protected readonly page = signal<Page<Customer> | null>(null);
  protected readonly query = signal('');
  protected readonly error = signal('');
  protected readonly pending = signal<Customer | null>(null);
  private debounce: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    this.load(0);
  }

  protected search(value: string): void {
    this.query.set(value);
    clearTimeout(this.debounce);
    this.debounce = setTimeout(() => this.load(0), 300);
  }

  protected load(pageIndex: number): void {
    this.api.customers({ q: this.query(), page: pageIndex, size: 10 }).subscribe({
      next: (p) => {
        this.error.set('');
        this.page.set(p);
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }

  protected askDelete(customer: Customer): void {
    this.pending.set(customer);
    this.dialog().nativeElement.showModal();
  }

  protected deletePending(): void {
    const customer = this.pending();
    this.dialog().nativeElement.close();
    if (!customer) return;
    this.api.deleteCustomer(customer.id).subscribe({
      next: () => {
        this.toast.show(`Customer ${customer.name} deleted`);
        const current = this.page();
        const lastOnPage = current !== null && current.content.length === 1 && current.page > 0;
        this.load(lastOnPage ? current.page - 1 : (current?.page ?? 0));
      },
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }
}
