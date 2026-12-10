import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PedidoService } from '../services/pedido-service';
import { PedidoResponse } from '../models/pedido-response';
import { Aviso, avisoDeError, esError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { SolesPipe } from '../../shared/soles.pipe';

/** Pedidos del cliente. Un pedido PENDIENTE se puede pagar o cancelar. */
@Component({
  selector: 'app-view-mis-pedidos',
  imports: [DatePipe, RouterLink, AvisoBox, EstadoBadge, SolesPipe],
  templateUrl: './view-mis-pedidos.html',
  styleUrl: './view-mis-pedidos.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewMisPedidos implements OnInit {
  private pedidoService = inject(PedidoService);

  pedidos = signal<PedidoResponse[]>([]);
  cargando = signal(true);
  aviso = signal<Aviso | null>(null);
  cancelandoId = signal<number | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.pedidoService.mios().subscribe({
      next: pedidos => {
        // Los más recientes primero.
        this.pedidos.set([...pedidos].sort((a, b) => b.id - a.id));
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar tus pedidos.'));
      }
    });
  }

  resumen(pedido: PedidoResponse): string {
    return pedido.detalles.map(d => (d.cantidad > 1 ? `${d.productoNombre} ×${d.cantidad}` : d.productoNombre)).join(', ');
  }

  cancelar(pedido: PedidoResponse): void {
    if (!confirm(`¿Cancelar el pedido #${pedido.id}? El stock vuelve al catálogo.`)) return;
    this.cancelandoId.set(pedido.id);
    this.aviso.set(null);
    this.pedidoService.cancelar(pedido.id).subscribe({
      next: actualizado => {
        this.cancelandoId.set(null);
        this.pedidos.update(lista => lista.map(p => (p.id === actualizado.id ? actualizado : p)));
        this.aviso.set({ tipo: 'ok', titulo: `Pedido #${pedido.id} cancelado`, detalle: 'Devolvimos el stock al catálogo.' });
      },
      error: err => {
        this.cancelandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo cancelar el pedido.'));
        if (esError(err, 409)) this.cargar();
      }
    });
  }
}
