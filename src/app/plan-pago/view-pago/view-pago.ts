import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { PedidoService } from '../../pedido/services/pedido-service';
import { PedidoResponse } from '../../pedido/models/pedido-response';
import { PlanPagoService } from '../services/plan-pago-service';
import { SimulacionPlanResponse } from '../models/plan-pago-response';
import { VentaService } from '../../venta/services/venta-service';
import { CompraFinalizadaResponse } from '../../venta/models/venta';
import { METODOS_PAGO, MetodoPago } from '../../pago/models/pago';
import { Aviso, avisoDeError, esError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { Icon } from '../../shared/icon/icon';
import { ProductPhoto } from '../../shared/product-photo/product-photo';
import { SolesPipe } from '../../shared/soles.pipe';

/**
 * Paso 2 de la compra: el cliente elige contado (1 cuota) o de 2 a 12 cuotas
 * y el método de pago. Ve la simulación del backend y, al confirmar,
 * "finalizar compra" crea la venta y el plan, y paga la 1.ª cuota.
 */
@Component({
  selector: 'app-view-pago',
  imports: [RouterLink, AvisoBox, EstadoBadge, Icon, ProductPhoto, SolesPipe],
  templateUrl: './view-pago.html',
  styleUrl: './view-pago.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewPago implements OnInit {
  private pedidoService = inject(PedidoService);
  private planPagoService = inject(PlanPagoService);
  private ventaService = inject(VentaService);

  /** Viene de la ruta /pago/:pedidoId. */
  pedidoId = input.required({ transform: numberAttribute });

  readonly metodos = METODOS_PAGO;
  readonly opcionesCuotas = Array.from({ length: 12 }, (_, i) => i + 1);

  pedido = signal<PedidoResponse | null>(null);
  cargando = signal(true);
  aviso = signal<Aviso | null>(null);

  cantCuotas = signal(1);
  metodo = signal<MetodoPago>('YAPE');
  simulacion = signal<SimulacionPlanResponse | null>(null);
  simulando = signal(false);

  /** true mientras se procesa el pago: evita el doble clic. */
  pagando = signal(false);
  cancelando = signal(false);
  resultado = signal<CompraFinalizadaResponse | null>(null);

  pagaHoy = computed(() => this.simulacion()?.montos[0] ?? null);
  nombreMetodo = computed(() => this.metodos.find(m => m.valor === this.metodo())?.texto ?? '');

  private simulacionSub?: Subscription;

  ngOnInit(): void {
    this.cargarPedido();
  }

  cargarPedido(): void {
    this.cargando.set(true);
    this.pedidoService.porId(this.pedidoId()).subscribe({
      next: pedido => {
        this.pedido.set(pedido);
        this.cargando.set(false);
        if (pedido.estado === 'PENDIENTE') this.simular();
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo cargar el pedido.'));
      }
    });
  }

  elegirCuotas(n: number): void {
    this.cantCuotas.set(n);
    this.simular();
  }

  /** Pide al backend los montos de cada cuota (no guarda nada). */
  private simular(): void {
    // Si el usuario cambia rápido de opción, se descarta la respuesta anterior.
    this.simulacionSub?.unsubscribe();
    this.simulando.set(true);
    this.simulacionSub = this.planPagoService.simular(this.pedidoId(), this.cantCuotas()).subscribe({
      next: simulacion => {
        this.simulacion.set(simulacion);
        this.simulando.set(false);
      },
      error: err => {
        this.simulando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo calcular las cuotas.'));
      }
    });
  }

  finalizarCompra(): void {
    if (this.pagando() || this.simulando()) return;
    this.pagando.set(true);
    this.aviso.set(null);

    this.ventaService.finalizarCompra({
      pedidoId: this.pedidoId(),
      cantCuotas: this.cantCuotas(),
      metodo: this.metodo()
    }).subscribe({
      next: resultado => {
        this.pagando.set(false);
        this.resultado.set(resultado);
      },
      error: err => {
        this.pagando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo finalizar la compra.'));
        // 409: el pedido ya se pagó o se canceló (por ejemplo, en otra pestaña).
        if (esError(err, 409)) this.cargarPedido();
      }
    });
  }

  cancelarPedido(): void {
    if (!confirm(`¿Cancelar el pedido #${this.pedidoId()}? El stock vuelve al catálogo.`)) return;
    this.cancelando.set(true);
    this.aviso.set(null);
    this.pedidoService.cancelar(this.pedidoId()).subscribe({
      next: pedido => {
        this.cancelando.set(false);
        this.pedido.set(pedido);
        this.aviso.set({ tipo: 'ok', titulo: `Pedido #${pedido.id} cancelado`, detalle: 'Devolvimos el stock al catálogo.' });
      },
      error: err => {
        this.cancelando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo cancelar el pedido.'));
        if (esError(err, 409)) this.cargarPedido();
      }
    });
  }

  /** Texto de cuándo se paga cada cuota en la simulación. */
  cuandoSePaga(indice: number): string {
    if (indice === 0) return 'Hoy';
    return indice === 1 ? 'En 1 mes' : `En ${indice} meses`;
  }
}
