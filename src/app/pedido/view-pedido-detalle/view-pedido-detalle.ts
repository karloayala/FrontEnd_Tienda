import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { PedidoResponse } from '../models/pedido-response';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { Icon } from '../../shared/icon/icon';
import { SolesPipe } from '../../shared/soles.pipe';

/** Ventana con el detalle de un pedido (productos, cliente y totales). */
@Component({
  selector: 'app-view-pedido-detalle',
  imports: [DatePipe, EstadoBadge, Icon, SolesPipe],
  templateUrl: './view-pedido-detalle.html',
  styleUrl: './view-pedido-detalle.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'cerrar.emit()' }
})
export class ViewPedidoDetalle {
  pedido = input.required<PedidoResponse>();
  cerrar = output<void>();
}
