import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CompraFinalizadaResponse, EstadoVenta, FinalizarCompraRequest, VentaResponse } from '../models/venta';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/ventas`;

  /** Cliente: crea la venta y el plan, y paga la 1.ª cuota en una sola transacción. */
  finalizarCompra(request: FinalizarCompraRequest): Observable<CompraFinalizadaResponse> {
    return this.http.post<CompraFinalizadaResponse>(`${this.url}/finalizar-compra`, request);
  }

  /** Cliente: sus propias ventas. */
  mias(): Observable<VentaResponse[]> {
    return this.http.get<VentaResponse[]>(`${this.url}/mias`);
  }

  /** Empleado: todas las ventas. */
  todas(): Observable<VentaResponse[]> {
    return this.http.get<VentaResponse[]>(this.url);
  }

  /** Empleado: ventas filtradas por estado. */
  porEstado(estado: EstadoVenta): Observable<VentaResponse[]> {
    return this.http.get<VentaResponse[]>(`${this.url}/estado/${estado}`);
  }
}
