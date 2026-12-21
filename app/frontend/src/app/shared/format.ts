import { HttpErrorResponse } from '@angular/common/http';
import { Problem } from '../core/models';

const euro = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });

export function money(value: number | null | undefined): string {
  return euro.format(value ?? 0);
}

export function statusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

/** Reads the API problem document out of a failed request. */
export function problemOf(error: unknown): Problem {
  const body = error instanceof HttpErrorResponse ? (error.error as Partial<Problem> | null) : null;
  return {
    status: error instanceof HttpErrorResponse ? error.status : 0,
    title: body?.title ?? 'Error',
    detail: body?.detail ?? 'Something went wrong. Please try again.',
    errors: body?.errors,
  };
}

export function today(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
