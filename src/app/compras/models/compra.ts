/** Línea de una compra a proveedor. */
export interface DetalleCompraRequest {
  productoId: number;
  cantidad: number;
  precioUnitario: number;
}

export interface CompraRequest {
  proveedorId: number;
  detalles: DetalleCompraRequest[];
}

/** El backend registra las compras con estado "RECIBIDO". */
export interface CompraResponse {
  id: number;
  fecha: string;
  total: number;
  estado: string;
  proveedorId: number;
}
