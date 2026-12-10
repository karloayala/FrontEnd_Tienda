import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { VentaService } from '../services/venta-service';
import { VentaResponse } from '../models/venta';
import { PlanPagoService } from '../../plan-pago/services/plan-pago-service';
import { CuotaResponse, PlanPagoResponse } from '../../plan-pago/models/plan-pago-response';
import { PagoService } from '../../pago/services/pago-service';
import { METODOS_PAGO, MetodoPago } from '../../pago/models/pago';
import { ToastService } from '../../shared/toast/toast.service';
import { Aviso, avisoDeError, esError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { SolesPipe } from '../../shared/soles.pipe';

/** Una venta del cliente con su plan de cuotas. */
interface Compra {
  venta: VentaResponse;
  plan: PlanPagoResponse | null;
}

/**
 * Compras del cliente y pago de las cuotas restantes.
 * Las cuotas se pagan en orden y por el monto exacto: solo la siguiente
 * cuota pendiente tiene el botón "Pagar".
 */
@Component({
  selector: 'app-view-mis-compras',
  imports: [DatePipe, RouterLink, AvisoBox, EstadoBadge, SolesPipe],
  templateUrl: './view-mis-compras.html',
  styleUrl: './view-mis-compras.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewMisCompras implements OnInit {
  private ventaService = inject(VentaService);
  private planPagoService = inject(PlanPagoService);
  private pagoService = inject(PagoService);
  private toast = inject(ToastService);

  readonly metodos = METODOS_PAGO;

  compras = signal<Compra[]>([]);
  cargando = signal(true);
  aviso = signal<Aviso | null>(null);
  /** Cuota que se está pagando: deshabilita todos los botones "Pagar". */
  pagandoCuotaId = signal<number | null>(null);
  /** Método elegido para cada venta (por defecto Yape). */
  metodoPorVenta = signal<Record<number, MetodoPago>>({});

  ngOnInit(): void {
    this.cargar();
  }

  /** Lee las ventas y, para cada una, su plan de pago. */
  cargar(): void {
    this.ventaService.mias().pipe(
      switchMap(ventas => {
        if (ventas.length === 0) return of([] as Compra[]);
        const ordenadas = [...ventas].sort((a, b) => b.id - a.id);
        return forkJoin(ordenadas.map(venta =>
          this.planPagoService.porVenta(venta.id).pipe(
            map(plan => ({ venta, plan })),
            catchError(() => of({ venta, plan: null }))
          )
        ));
      })
    ).subscribe({
      next: compras => {
        this.compras.set(compras);
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar tus compras.'));
      }
    });
  }

  productos(venta: VentaResponse): string {
    return venta.detalles.map(d => (d.cantidad > 1 ? `${d.productoNombre} ×${d.cantidad}` : d.productoNombre)).join(', ');
  }

  pagadas(plan: PlanPagoResponse): number {
    return plan.cuotas.filter(c => c.estado === 'PAGADA').length;
  }

  falta(plan: PlanPagoResponse): number {
    const centimos = plan.cuotas.filter(c => c.estado === 'PENDIENTE').reduce((suma, c) => suma + Math.round(c.monto * 100), 0);
    return centimos / 100;
  }

  /** La siguiente cuota que se puede pagar (la pendiente con menor número). */
  siguiente(plan: PlanPagoResponse): CuotaResponse | undefined {
    return [...plan.cuotas].sort((a, b) => a.numeroCuota - b.numeroCuota).find(c => c.estado === 'PENDIENTE');
  }

  metodo(ventaId: number): MetodoPago {
    return this.metodoPorVenta()[ventaId] ?? 'YAPE';
  }

  elegirMetodo(ventaId: number, metodo: MetodoPago): void {
    this.metodoPorVenta.update(m => ({ ...m, [ventaId]: metodo }));
  }

  pagar(compra: Compra, cuota: CuotaResponse): void {
    if (this.pagandoCuotaId() !== null) return;
    this.pagandoCuotaId.set(cuota.id);
    this.aviso.set(null);

    this.pagoService.pagarCuota({ cuotaId: cuota.id, monto: cuota.monto, metodo: this.metodo(compra.venta.id) }).pipe(
      // Después de pagar se vuelve a leer el plan para mostrar el estado real.
      switchMap(pago => this.planPagoService.porVenta(compra.venta.id).pipe(map(plan => ({ pago, plan }))))
    ).subscribe({
      next: ({ pago, plan }) => {
        this.pagandoCuotaId.set(null);
        this.compras.update(lista => lista.map(c =>
          c.venta.id === compra.venta.id ? { venta: { ...c.venta, estado: pago.estadoVenta }, plan } : c
        ));
        this.toast.mostrar({
          mensaje: pago.estadoVenta === 'PAGADA'
            ? `Cuota ${cuota.numeroCuota} pagada. ¡Terminaste de pagar la venta #${compra.venta.id}!`
            : `Cuota ${cuota.numeroCuota} pagada`
        });
      },
      error: err => {
        this.pagandoCuotaId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo pagar la cuota.'));
        // 409: ya estaba pagada o fuera de orden (por ejemplo, desde otra pestaña).
        if (esError(err, 409)) this.cargar();
      }
    });
  }
}
