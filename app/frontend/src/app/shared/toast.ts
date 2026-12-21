import { Injectable, signal } from '@angular/core';

/** One short confirmation message, shown in the shell and announced to screen readers. */
@Injectable({ providedIn: 'root' })
export class Toast {
  readonly message = signal('');
  private timer: ReturnType<typeof setTimeout> | undefined;

  show(message: string): void {
    clearTimeout(this.timer);
    this.message.set(message);
    this.timer = setTimeout(() => this.message.set(''), 5000);
  }
}
