import { EstadoVenta } from '../../venta/models/venta';
import { EstadoCuota } from '../../pago/models/pago';

/** "CONTADO" (1 cuota) o "CUOTAS" (2 a 12). */
export type TipoPago = 'CONTADO' | 'CUOTAS';

export interface CuotaResponse {
  id: number;
  numeroCuota: number;
  monto: number;
  fechaVencimiento: string;
  estado: EstadoCuota;
  planPagoId: number;
  pagoId: number | null;
}

export interface PlanPagoResponse {
  id: number;
  tipoPago: TipoPago;
  cantCuotas: number;
  ventaId: number;
  totalVenta: number;
  estadoVenta: EstadoVenta;
  cuotas: CuotaResponse[];
}

/** Vista previa de las cuotas antes de pagar (no guarda nada). */
export interface SimulacionPlanResponse {
  pedidoId: number;
  total: number;
  cantCuotas: number;
  tipoPago: TipoPago;
  montos: number[];
}
