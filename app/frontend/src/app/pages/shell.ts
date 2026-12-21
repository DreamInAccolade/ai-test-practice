import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Auth } from '../core/auth';
import { Toast } from '../shared/toast';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="topbar">
      <a class="brand" routerLink="/dashboard">InvoiceLab</a>
      <nav aria-label="Main">
        <a routerLink="/dashboard" routerLinkActive="active" ariaCurrentWhenActive="page">Dashboard</a>
        <a routerLink="/customers" routerLinkActive="active" ariaCurrentWhenActive="page">Customers</a>
        <a routerLink="/products" routerLinkActive="active" ariaCurrentWhenActive="page">Products</a>
        <a routerLink="/invoices" routerLinkActive="active" ariaCurrentWhenActive="page">Invoices</a>
      </nav>
      <div class="account">
        @if (auth.user(); as user) {
          <span class="account-name" data-testid="account-name">{{ user.name }}</span>
          <span class="badge" data-testid="account-role">{{ user.role === 'ADMIN' ? 'Admin' : 'Accountant' }}</span>
          <span class="account-tenant" data-testid="account-tenant">{{ user.tenantName }}</span>
        }
        <button type="button" class="btn" (click)="auth.logout()">Sign out</button>
      </div>
    </header>
    <main id="main" class="content" tabindex="-1">
      <router-outlet />
    </main>
    <div class="toast-area" role="status" aria-live="polite">
      @if (toast.message()) {
        <p class="toast" data-testid="toast">{{ toast.message() }}</p>
      }
    </div>
  `,
})
export class Shell {
  protected readonly auth = inject(Auth);
  protected readonly toast = inject(Toast);
}
