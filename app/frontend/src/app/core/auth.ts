import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, tap, throwError } from 'rxjs';
import { Api } from './api';
import { Lab } from './lab';
import { User } from './models';

const TOKEN_KEY = 'invoicelab.token';
const USER_KEY = 'invoicelab.user';

@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly api = inject(Api);
  private readonly router = inject(Router);
  private readonly lab = inject(Lab);

  readonly user = signal<User | null>(readStoredUser());
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(email: string, password: string) {
    return this.api.login(email, password).pipe(
      tap((result) => {
        localStorage.setItem(TOKEN_KEY, result.token);
        localStorage.setItem(USER_KEY, JSON.stringify(result.user));
        this.user.set(result.user);
      }),
    );
  }

  logout(): void {
    // Planted defect UI_LOGOUT: the session stays in the browser after sign out.
    if (!this.lab.on('UI_LOGOUT')) {
      this.clear();
    }
    void this.router.navigate(['/login']);
  }

  clear(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null);
  }
}

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw && localStorage.getItem(TOKEN_KEY) ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const token = auth.token;
  const authorized = token && request.url.startsWith('/api/') && !request.url.startsWith('/api/auth/login')
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;
  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      // An expired or missing token sends the user back to the login page.
      if (error.status === 401 && !request.url.startsWith('/api/auth/login')) {
        auth.clear();
        void router.navigate(['/login'], { queryParams: { expired: 1 } });
      }
      return throwError(() => error);
    }),
  );
};

export const signedIn: CanActivateFn = () => {
  const auth = inject(Auth);
  return auth.token ? true : inject(Router).createUrlTree(['/login']);
};

export const signedOut: CanActivateFn = () => {
  const auth = inject(Auth);
  return auth.token ? inject(Router).createUrlTree(['/dashboard']) : true;
};
