import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { Page, Product } from '../core/models';
import { money, problemOf } from '../shared/format';
import { Pagination } from '../shared/pagination';
import { Toast } from '../shared/toast';

@Component({
  selector: 'app-products',
  imports: [ReactiveFormsModule, Pagination],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="page-head">
      <h1>Products</h1>
      @if (auth.isAdmin() && !editing()) {
        <button type="button" class="btn btn-primary" (click)="open(null)">New product</button>
      }
    </div>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    @if (editing()) {
      <form class="card form" [formGroup]="form" (ngSubmit)="save()" novalidate aria-labelledby="product-form-title">
        <h2 id="product-form-title">{{ editId() === null ? 'New product' : 'Edit product' }}</h2>
        <div class="field-row">
          <div class="field">
            <label for="sku">SKU</label>
            <input id="sku" formControlName="sku" aria-describedby="sku-error" />
            <p class="field-error" id="sku-error" data-testid="sku-error">{{ message('sku') }}</p>
          </div>
          <div class="field">
            <label for="product-name">Name</label>
            <input id="product-name" formControlName="name" aria-describedby="product-name-error" />
            <p class="field-error" id="product-name-error" data-testid="product-name-error">{{ message('name') }}</p>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <label for="unitPrice">Unit price (EUR)</label>
            <input id="unitPrice" type="number" step="0.01" min="0" formControlName="unitPrice" aria-describedby="unitPrice-error" />
            <p class="field-error" id="unitPrice-error" data-testid="unitPrice-error">{{ message('unitPrice') }}</p>
          </div>
          <div class="field">
            <label for="taxRate">Tax rate (%)</label>
            <input id="taxRate" type="number" step="0.01" min="0" max="100" formControlName="taxRate" aria-describedby="taxRate-error" />
            <p class="field-error" id="taxRate-error" data-testid="taxRate-error">{{ message('taxRate') }}</p>
          </div>
        </div>
        <div class="field check">
          <input id="active" type="checkbox" formControlName="active" />
          <label for="active">Active</label>
        </div>
        <div class="form-actions">
          <button type="button" class="btn" (click)="editing.set(false)">Cancel</button>
          <button type="submit" class="btn btn-primary">Save product</button>
        </div>
      </form>
    }
    <form class="toolbar" role="search" (submit)="$event.preventDefault()">
      <label for="product-search">Search products</label>
      <input id="product-search" type="search" placeholder="Name or SKU"
             [value]="query()" (input)="search($any($event.target).value)" />
    </form>
    @if (page(); as p) {
      <div class="card">
        @if (p.content.length === 0) {
          <p class="empty">No products match your search.</p>
        } @else {
          <table aria-label="Products">
            <thead>
              <tr>
                <th scope="col">SKU</th><th scope="col">Name</th><th scope="col" class="num">Unit price</th>
                <th scope="col" class="num">Tax rate</th><th scope="col">State</th>
                @if (auth.isAdmin()) { <th scope="col">Actions</th> }
              </tr>
            </thead>
            <tbody>
              @for (product of p.content; track product.id) {
                <tr>
                  <td>{{ product.sku }}</td>
                  <th scope="row">{{ product.name }}</th>
                  <td class="num">{{ money(product.unitPrice) }}</td>
                  <td class="num">{{ product.taxRate }}%</td>
                  <td>{{ product.active ? 'Active' : 'Inactive' }}</td>
                  @if (auth.isAdmin()) {
                    <td class="actions">
                      <button type="button" class="link" [attr.aria-label]="'Edit ' + product.name" (click)="open(product)">Edit</button>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        }
        <app-pagination [page]="p.page" [totalPages]="p.totalPages" [total]="p.totalElements"
                        singular="product" plural="products" (pageChange)="load($event)" />
      </div>
    } @else if (!error()) {
      <p role="status">Loading products…</p>
    }
  `,
})
export class Products {
  private readonly api = inject(Api);
  private readonly toast = inject(Toast);
  protected readonly auth = inject(Auth);
  protected readonly page = signal<Page<Product> | null>(null);
  protected readonly query = signal('');
  protected readonly error = signal('');
  protected readonly editing = signal(false);
  protected readonly editId = signal<number | null>(null);
  protected readonly submitted = signal(false);
  protected readonly serverErrors = signal<Record<string, string>>({});
  protected readonly money = money;
  protected readonly form = inject(FormBuilder).nonNullable.group({
    sku: ['', [Validators.required, Validators.pattern(/^[A-Z0-9-]{3,20}$/)]],
    name: ['', [Validators.required, Validators.maxLength(120)]],
    unitPrice: [0, [Validators.required, Validators.min(0)]],
    taxRate: [20, [Validators.required, Validators.min(0), Validators.max(100)]],
    active: [true],
  });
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
    this.api.products({ q: this.query(), page: pageIndex, size: 10 }).subscribe({
      next: (p) => this.page.set(p),
      error: (e) => this.error.set(problemOf(e).detail),
    });
  }

  protected open(product: Product | null): void {
    this.submitted.set(false);
    this.serverErrors.set({});
    this.editId.set(product?.id ?? null);
    this.form.reset(product
      ? { sku: product.sku, name: product.name, unitPrice: product.unitPrice, taxRate: product.taxRate, active: product.active }
      : { sku: '', name: '', unitPrice: 0, taxRate: 20, active: true });
    this.editing.set(true);
  }

  protected message(field: 'sku' | 'name' | 'unitPrice' | 'taxRate'): string {
    const server = this.serverErrors()[field];
    if (server) return server;
    const control = this.form.controls[field];
    if (!this.submitted() || control.valid) return '';
    switch (field) {
      case 'sku': return control.hasError('required') ? 'SKU is required' : 'SKU uses capital letters, digits and dashes (3 to 20)';
      case 'name': return 'Name is required';
      case 'unitPrice': return 'Unit price cannot be negative';
      case 'taxRate': return 'Tax rate is between 0 and 100';
    }
  }

  protected save(): void {
    this.submitted.set(true);
    this.serverErrors.set({});
    if (this.form.invalid) return;
    const id = this.editId();
    this.api.saveProduct(id, this.form.getRawValue()).subscribe({
      next: (saved) => {
        this.editing.set(false);
        this.toast.show(`Product ${saved.name} ${id === null ? 'created' : 'updated'}`);
        this.load(this.page()?.page ?? 0);
      },
      error: (e) => {
        const problem = problemOf(e);
        if (problem.errors) this.serverErrors.set(problem.errors);
        else this.error.set(problem.detail);
      },
    });
  }
}
