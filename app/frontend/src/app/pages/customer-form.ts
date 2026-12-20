import { ChangeDetectionStrategy, Component, inject, input, signal, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../core/api';
import { Lab } from '../core/lab';
import { problemOf } from '../shared/format';
import { Toast } from '../shared/toast';

type Field = 'name' | 'email' | 'phone' | 'city' | 'country' | 'vatNumber';

@Component({
  selector: 'app-customer-form',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>{{ id() ? 'Edit customer' : 'New customer' }}</h1>
    @if (error()) {
      <p class="alert" role="alert">{{ error() }}</p>
    }
    <form class="card form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <div class="field">
        <label for="name">Name</label>
        <input id="name" formControlName="name" [attr.aria-invalid]="message('name') ? 'true' : null" aria-describedby="name-error" />
        <p class="field-error" id="name-error" data-testid="name-error">{{ message('name') }}</p>
      </div>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" [attr.aria-invalid]="message('email') ? 'true' : null" aria-describedby="email-error" />
        <p class="field-error" id="email-error" data-testid="email-error">{{ message('email') }}</p>
      </div>
      <div class="field">
        <!-- Planted defect UI_A11Y: the phone field loses its label. -->
        @if (!lab.on('UI_A11Y')) {
          <label for="phone">Phone</label>
        }
        <input id="phone" formControlName="phone" [attr.placeholder]="lab.on('UI_A11Y') ? 'Phone' : null" aria-describedby="phone-error" />
        <p class="field-error" id="phone-error" data-testid="phone-error">{{ message('phone') }}</p>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="city">City</label>
          <input id="city" formControlName="city" aria-describedby="city-error" />
          <p class="field-error" id="city-error" data-testid="city-error">{{ message('city') }}</p>
        </div>
        <div class="field">
          <label for="country">Country</label>
          <input id="country" formControlName="country" aria-describedby="country-error" />
          <p class="field-error" id="country-error" data-testid="country-error">{{ message('country') }}</p>
        </div>
      </div>
      <div class="field">
        <label for="vatNumber">VAT number</label>
        <input id="vatNumber" formControlName="vatNumber" [attr.aria-invalid]="message('vatNumber') ? 'true' : null" aria-describedby="vat-hint vat-error" />
        <p class="hint" id="vat-hint">Optional. Example: FR12345678901</p>
        <p class="field-error" id="vat-error" data-testid="vat-error">{{ message('vatNumber') }}</p>
      </div>
      <div class="form-actions">
        <a class="btn" routerLink="/customers">Cancel</a>
        <button type="submit" class="btn btn-primary" [class.btn-low-contrast]="lab.on('UI_A11Y')" [disabled]="busy()">Save customer</button>
      </div>
    </form>
  `,
})
export class CustomerForm implements OnInit {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);
  protected readonly lab = inject(Lab);
  /** Route parameter, bound by the router. Empty on the "new" page. */
  readonly id = input<string>();
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.maxLength(30)],
    city: ['', Validators.maxLength(80)],
    country: ['', Validators.maxLength(80)],
    vatNumber: ['', Validators.pattern(/^[A-Z]{2}[A-Z0-9]{2,12}$/)],
  });
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly serverErrors = signal<Record<string, string>>({});

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.api.customer(Number(id)).subscribe({
        next: (c) => this.form.setValue({
          name: c.name, email: c.email, phone: c.phone ?? '', city: c.city ?? '',
          country: c.country ?? '', vatNumber: c.vatNumber ?? '',
        }),
        error: (e) => this.error.set(problemOf(e).detail),
      });
    }
  }

  protected message(field: Field): string {
    const server = this.serverErrors()[field];
    if (server) return server;
    const control = this.form.controls[field];
    if (!this.submitted() || control.valid) return '';
    if (control.hasError('required')) return field === 'name' ? 'Name is required' : 'Email is required';
    if (control.hasError('email')) return 'Enter a valid email';
    if (control.hasError('pattern')) return 'VAT number looks like FR12345678901';
    return 'This value is too long';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.serverErrors.set({});
    this.error.set('');
    if (this.form.invalid) return;
    this.busy.set(true);
    const id = this.id() ? Number(this.id()) : null;
    this.api.saveCustomer(id, this.form.getRawValue()).subscribe({
      next: (saved) => {
        this.toast.show(`Customer ${saved.name} ${id === null ? 'created' : 'updated'}`);
        void this.router.navigate(['/customers']);
      },
      error: (e) => {
        this.busy.set(false);
        const problem = problemOf(e);
        if (problem.errors) this.serverErrors.set(problem.errors);
        else this.error.set(problem.detail);
      },
    });
  }
}
