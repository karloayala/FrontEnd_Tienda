import { PlanPagoResponse } from '../../plan-pago/models/plan-pago-response';
import { MetodoPago, PagoResponse } from '../../pago/models/pago';

/** EN_PAGO mientras faltan cuotas; PAGADA al pagar la última (o al contado). */
export type EstadoVenta = 'EN_PAGO' | 'PAGADA'
  | 'PENDIENTE' | 'CONFIRMADA' | 'PGOCNTDO' | 'CANCELADA' | 'COMPLETADA' | 'PAGANDO';

export interface VentaDetalleResponse {
  id: number;
  ventaId: number;
  fecha: string;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface VentaResponse {
  id: number;
  pedidoId: number;
  fecha: string;
  total: number;
  estado: EstadoVenta;
  clienteId: number;
  clienteNombre: string;
  clienteDocumento: string;
  clienteEmail: string;
  detalles: VentaDetalleResponse[];
}

/** Body de POST /api/ventas/finalizar-compra. */
export interface FinalizarCompraRequest {
  pedidoId: number;
  cantCuotas: number;
  metodo: MetodoPago;
}

/** Respuesta 201 de finalizar compra: venta + plan + pago de la 1.ª cuota. */
export interface CompraFinalizadaResponse {
  venta: VentaResponse;
  planPago: PlanPagoResponse;
  primerPago: PagoResponse;
}
