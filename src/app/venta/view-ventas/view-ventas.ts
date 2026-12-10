import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { VentaService } from '../services/venta-service';
import { EstadoVenta, VentaResponse } from '../models/venta';
import { PlanPagoService } from '../../plan-pago/services/plan-pago-service';
import { PlanPagoResponse } from '../../plan-pago/models/plan-pago-response';
import { Aviso, avisoDeError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { Icon } from '../../shared/icon/icon';
import { SolesPipe } from '../../shared/soles.pipe';

/** Todas las ventas (EMPLEADO), con filtro por estado y el plan de cuotas de cada una. */
@Component({
  selector: 'app-view-ventas',
  imports: [DatePipe, AvisoBox, EstadoBadge, Icon, SolesPipe],
  templateUrl: './view-ventas.html',
  styleUrl: './view-ventas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'cerrarPlan()' }
})
export class ViewVentas implements OnInit {
  private ventaService = inject(VentaService);
  private planPagoService = inject(PlanPagoService);

  readonly estados: { valor: EstadoVenta; texto: string }[] = [
    { valor: 'EN_PAGO', texto: 'En pago' },
    { valor: 'PAGADA', texto: 'Pagadas' }
  ];

  ventas = signal<VentaResponse[]>([]);
  filtro = signal<EstadoVenta | null>(null);
  cargando = signal(true);
  aviso = signal<Aviso | null>(null);

  /** Venta abierta en la ventana de detalle y su plan. */
  ventaAbierta = signal<VentaResponse | null>(null);
  plan = signal<PlanPagoResponse | null>(null);
  cargandoPlan = signal(false);

  ngOnInit(): void {
    this.filtrar(null);
  }

  filtrar(estado: EstadoVenta | null): void {
    this.filtro.set(estado);
    this.cargando.set(true);
    const consulta = estado ? this.ventaService.porEstado(estado) : this.ventaService.todas();
    consulta.subscribe({
      next: ventas => {
        this.ventas.set([...ventas].sort((a, b) => b.id - a.id));
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar las ventas.'));
      }
    });
  }

  verPlan(venta: VentaResponse): void {
    this.ventaAbierta.set(venta);
    this.plan.set(null);
    this.cargandoPlan.set(true);
    this.planPagoService.porVenta(venta.id).subscribe({
      next: plan => {
        this.plan.set(plan);
        this.cargandoPlan.set(false);
      },
      error: err => {
        this.cargandoPlan.set(false);
        this.cerrarPlan();
        this.aviso.set(avisoDeError(err, 'No se pudo cargar el plan de pago.'));
      }
    });
  }

  cerrarPlan(): void {
    this.ventaAbierta.set(null);
  }
}
