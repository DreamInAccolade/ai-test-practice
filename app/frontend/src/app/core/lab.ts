import { Injectable, inject, signal } from '@angular/core';
import { Api } from './api';

/** Knows which planted UI defects are switched on (see the Lab endpoints of the API). */
@Injectable({ providedIn: 'root' })
export class Lab {
  private readonly api = inject(Api);
  private readonly active = signal<ReadonlySet<string>>(new Set());

  refresh(): void {
    this.api.defects().subscribe({
      next: (list) => this.active.set(new Set(list.filter((d) => d.active).map((d) => d.id))),
      error: () => this.active.set(new Set()),
    });
  }

  on(defect: 'UI_A11Y' | 'UI_VISUAL' | 'UI_LOGOUT'): boolean {
    return this.active().has(defect);
  }
}
