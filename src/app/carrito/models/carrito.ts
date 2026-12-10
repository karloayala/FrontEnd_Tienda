/** Estados del carrito en el backend. */
export type EstadoCarrito = 'ACTIVO' | 'PROCESADO';

/** Línea del carrito. El precio lo pone el backend desde el catálogo. */
export interface DetalleCarritoResponse {
  id: number;
  carritoId: number;
  productoId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface CarritoResponse {
  id: number;
  fechaCreacion: string;
  estado: EstadoCarrito;
  clienteId: number;
  detalles: DetalleCarritoResponse[];
  total: number;
}

/** Body de POST /api/carritos/mio/items (solo producto y cantidad). */
export interface CarritoItemRequest {
  productoId: number;
  cantidad: number;
}
