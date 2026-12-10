import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Nombres de los estados del backend. */
const ESTADOS: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  COMPLETADO: 'Completado',
  CANCELADO: 'Cancelado',
  EN_PAGO: 'En pago',
  PAGADA: 'Pagada',
  ACTIVO: 'Activo',
  PROCESADO: 'Procesado',
  CONFIRMADA: 'Confirmada',
  PGOCNTDO: 'Pago al contado',
  CANCELADA: 'Cancelada',
  COMPLETADA: 'Completada',
  PAGANDO: 'Pagando',
  RECIBIDO: 'Recibido'
};

@Component({
  selector: 'app-estado-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="estado-texto">{{ texto() }}</span>`
})
export class EstadoBadge {
  estado = input.required<string>();
  protected texto = computed(() => ESTADOS[this.estado()] ?? this.estado());
}
