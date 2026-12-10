export interface CategoriaRequest {
  nombre: string;
  descripcion: string;
}

export interface CategoriaResponse extends CategoriaRequest {
  id: number;
}
