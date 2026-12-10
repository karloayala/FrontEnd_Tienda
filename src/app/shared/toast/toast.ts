import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast" role="status" aria-live="polite">
      @if (toasts.actual(); as t) {
        <span>{{ t.mensaje }}</span>
        @if (t.accion) {
          <a [routerLink]="t.accion.ruta" (click)="toasts.cerrar()">{{ t.accion.texto }}</a>
        }
      }
    </div>
  `,
  styles: `
    .toast {
      position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%); z-index: 60;
      display: flex; align-items: center; gap: 14px; font-size: 14px;
      background: var(--ink); color: #fff; border-radius: 14px;
    }
    .toast:not(:empty) { padding: 10px 10px 10px 16px; }
    a { color: #fff; text-decoration: none; background: #ffffff1f; border-radius: 9px; padding: 7px 12px; font-weight: 500; }
  `
})
export class ToastHost {
  toasts = inject(ToastService);
}
