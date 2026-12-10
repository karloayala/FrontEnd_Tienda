import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Aviso } from '../../services/api-error';

/** Muestra un aviso de éxito, error o información con título y detalle. */
@Component({
  selector: 'app-aviso',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (aviso(); as a) {
      <div class="msg" [class]="'msg msg-' + a.tipo" [attr.role]="a.tipo === 'error' ? 'alert' : 'status'">
        <strong>{{ a.titulo }}</strong>
        @if (a.detalle) { {{ a.detalle }} }
      </div>
    }
  `
})
export class AvisoBox {
  aviso = input<Aviso | null>(null);
}
