/** PENDIENTE → COMPLETADO (compra finalizada) o CANCELADO. */
export type EstadoPedido = 'PENDIENTE' | 'COMPLETADO' | 'CANCELADO';

export const ESTADOS_PEDIDO: EstadoPedido[] = ['PENDIENTE', 'COMPLETADO', 'CANCELADO'];

export interface DetallePedidoResponse {
  id: number;
  pedidoId: number;
  fecha: string;
  productoId: number;
  productoNombre: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface PedidoResponse {
  id: number;
  fecha: string;
  total: number;
  estado: EstadoPedido;
  clienteId: number;
  clienteNombre: string;
  clienteDocumento: string;
  detalles: DetallePedidoResponse[];
  ventaId: number | null;
}
