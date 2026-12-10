import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CompraRequest, CompraResponse } from '../models/compra';

/** Compras de abastecimiento a proveedores (solo EMPLEADO). */
@Injectable({ providedIn: 'root' })
export class CompraService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/compras`;

  registrar(compra: CompraRequest): Observable<CompraResponse> {
    return this.http.post<CompraResponse>(this.url, compra);
  }

  porProveedor(proveedorId: number): Observable<CompraResponse[]> {
    return this.http.get<CompraResponse[]>(`${this.url}/proveedor/${proveedorId}`);
  }

  /** El backend no tiene "listar todas": se consultan por estado. */
  porEstado(estado: string): Observable<CompraResponse[]> {
    return this.http.get<CompraResponse[]>(`${this.url}/estado/${encodeURIComponent(estado)}`);
  }
}
