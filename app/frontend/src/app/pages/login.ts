import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Auth } from '../core/auth';
import { problemOf } from '../shared/format';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="login">
      <form class="card login-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <p class="brand">InvoiceLab</p>
        <h1>Sign in to InvoiceLab</h1>
        @if (expired) {
          <p class="notice" role="status">Your session has ended. Please sign in again.</p>
        }
        @if (error()) {
          <p class="alert" role="alert">{{ error() }}</p>
        }
        <div class="field">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email" autocomplete="username"
                 [attr.aria-invalid]="emailError() ? 'true' : null" aria-describedby="email-error" />
          <p class="field-error" id="email-error" data-testid="email-error">{{ emailError() }}</p>
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password"
                 [attr.aria-invalid]="passwordError() ? 'true' : null" aria-describedby="password-error" />
          <p class="field-error" id="password-error" data-testid="password-error">{{ passwordError() }}</p>
        </div>
        <button type="submit" class="btn btn-primary" [disabled]="busy()">
          {{ busy() ? 'Signing in…' : 'Sign in' }}
        </button>
        <p class="hint">Training app. Demo accounts are listed in the README.</p>
      </form>
    </main>
  `,
})
export class Login {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  protected readonly expired = inject(ActivatedRoute).snapshot.queryParamMap.has('expired');
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected emailError(): string {
    const control = this.form.controls.email;
    if (!this.submitted() || control.valid) return '';
    return control.hasError('required') ? 'Email is required' : 'Enter a valid email';
  }

  protected passwordError(): string {
    return this.submitted() && this.form.controls.password.invalid ? 'Password is required' : '';
  }

  protected submit(): void {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid) return;
    this.busy.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email.trim(), password).subscribe({
      next: () => void this.router.navigate(['/dashboard']),
      error: (e) => {
        this.busy.set(false);
        this.error.set(problemOf(e).status === 401 ? 'Invalid email or password.' : problemOf(e).detail);
      },
    });
  }
}
