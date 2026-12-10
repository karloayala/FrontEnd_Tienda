import { EstadoVenta } from '../../venta/models/venta';

/** Métodos de pago que acepta el backend (enum MetodoPago). */
export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'YAPE' | 'PLIN';

export const METODOS_PAGO: { valor: MetodoPago; texto: string; icono: 'phone' | 'card' | 'bank' | 'cash' }[] = [
  { valor: 'YAPE', texto: 'Yape', icono: 'phone' },
  { valor: 'PLIN', texto: 'Plin', icono: 'phone' },
  { valor: 'TARJETA', texto: 'Tarjeta', icono: 'card' },
  { valor: 'TRANSFERENCIA', texto: 'Transferencia', icono: 'bank' },
  { valor: 'EFECTIVO', texto: 'Efectivo', icono: 'cash' }
];

export type EstadoCuota = 'PENDIENTE' | 'PAGADA';

/** Body de POST /api/pagos: la cuota se paga en orden y por el monto exacto. */
export interface PagoRequest {
  cuotaId: number;
  monto: number;
  metodo: MetodoPago;
}

export interface PagoResponse {
  id: number;
  metodo: MetodoPago;
  monto: number;
  fechaPago: string;
  cuotaId: number;
  estadoCuota: EstadoCuota;
  estadoVenta: EstadoVenta;
}
