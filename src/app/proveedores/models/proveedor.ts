export interface ProveedorRequest {
  nombre: string;
  contacto: string;
  telefono: string;
}

export interface ProveedorResponse extends ProveedorRequest {
  id: number;
}
