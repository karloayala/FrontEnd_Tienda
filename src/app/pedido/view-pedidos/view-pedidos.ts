import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Observable } from 'rxjs';
import { PedidoService } from '../services/pedido-service';
import { ESTADOS_PEDIDO, EstadoPedido, PedidoResponse } from '../models/pedido-response';
import { ViewPedidoDetalle } from '../view-pedido-detalle/view-pedido-detalle';
import { Aviso, avisoDeError, esError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { Icon } from '../../shared/icon/icon';
import { SolesPipe } from '../../shared/soles.pipe';

/**
 * Todos los pedidos (EMPLEADO). Puede filtrarlos por estado o documento
 * y cancelar los pendientes (por ejemplo, uno abandonado que tiene stock reservado).
 * El empleado ya no confirma pedidos: el cliente finaliza la compra solo.
 */
@Component({
  selector: 'app-view-pedidos',
  imports: [DatePipe, ViewPedidoDetalle, AvisoBox, EstadoBadge, Icon, SolesPipe],
  templateUrl: './view-pedidos.html',
  styleUrl: './view-pedidos.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewPedidos implements OnInit {
  private pedidoService = inject(PedidoService);

  readonly estados = ESTADOS_PEDIDO;

  /** Lo que muestra la tabla según el filtro. */
  pedidos = signal<PedidoResponse[]>([]);
  filtroEstado = signal<EstadoPedido | null>(null);
  documento = signal('');
  cargando = signal(true);
  aviso = signal<Aviso | null>(null);
  seleccionado = signal<PedidoResponse | null>(null);
  cancelandoId = signal<number | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  /** Recarga la tabla con el filtro actual. */
  cargar(): void {
    this.aplicarFiltro();
  }

  filtrarPorEstado(estado: EstadoPedido | null): void {
    this.filtroEstado.set(estado);
    this.documento.set('');
    this.aplicarFiltro();
  }

  buscarPorDocumento(): void {
    this.filtroEstado.set(null);
    this.aplicarFiltro();
  }

  limpiar(): void {
    this.documento.set('');
    this.filtrarPorEstado(null);
  }

  private aplicarFiltro(): void {
    const documento = this.documento().trim();
    const estado = this.filtroEstado();
    let consulta: Observable<PedidoResponse[]>;
    if (documento) consulta = this.pedidoService.porDocumento(documento);
    else if (estado) consulta = this.pedidoService.porEstado(estado);
    else consulta = this.pedidoService.todos();

    this.cargando.set(true);
    consulta.subscribe({
      next: pedidos => {
        this.pedidos.set([...pedidos].sort((a, b) => b.id - a.id));
        this.cargando.set(false);
      },
      error: err => {
        this.pedidos.set([]);
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar los pedidos.'));
      }
    });
  }

  cancelar(pedido: PedidoResponse): void {
    if (!confirm(`¿Cancelar el pedido #${pedido.id} de ${pedido.clienteNombre}? El stock vuelve al catálogo.`)) return;
    this.cancelandoId.set(pedido.id);
    this.aviso.set(null);
    this.pedidoService.cancelar(pedido.id).subscribe({
      next: () => {
        this.cancelandoId.set(null);
        this.aviso.set({ tipo: 'ok', titulo: `Pedido #${pedido.id} cancelado`, detalle: 'El stock reservado volvió al catálogo.' });
        this.cargar();
      },
      error: err => {
        this.cancelandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo cancelar el pedido.'));
        if (esError(err, 409)) this.cargar();
      }
    });
  }
}
