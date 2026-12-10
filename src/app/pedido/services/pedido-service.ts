import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { EstadoPedido, PedidoResponse } from '../models/pedido-response';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pedidos`;

  /** Cliente: convierte su carrito en pedido y reserva el stock. */
  generarDesdeMiCarrito(): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(`${this.url}/mi-carrito`, null);
  }

  /** Cliente: sus propios pedidos. */
  mios(): Observable<PedidoResponse[]> {
    return this.http.get<PedidoResponse[]>(`${this.url}/mios`);
  }

  /** Un pedido (el cliente solo puede ver los suyos). */
  porId(id: number): Observable<PedidoResponse> {
    return this.http.get<PedidoResponse>(`${this.url}/${id}`);
  }

  /** Cliente o empleado: cancela un pedido PENDIENTE y devuelve el stock. */
  cancelar(id: number): Observable<PedidoResponse> {
    return this.http.put<PedidoResponse>(`${this.url}/${id}/cancelar`, null);
  }

  /** Empleado: todos los pedidos. */
  todos(): Observable<PedidoResponse[]> {
    return this.http.get<PedidoResponse[]>(this.url);
  }

  /** Empleado: pedidos por estado. */
  porEstado(estado: EstadoPedido): Observable<PedidoResponse[]> {
    return this.http.get<PedidoResponse[]>(`${this.url}/estado/${estado}`);
  }

  /** Empleado: pedidos de un cliente por su documento. */
  porDocumento(documento: string): Observable<PedidoResponse[]> {
    return this.http.get<PedidoResponse[]>(`${this.url}/documento/${encodeURIComponent(documento)}`);
  }
}
