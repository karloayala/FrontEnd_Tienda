import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CarritoItemRequest, CarritoResponse } from '../models/carrito';

/**
 * "Mi carrito": el backend sabe quién es el cliente por la sesión,
 * así que nunca se envía clienteId ni precio.
 * Guarda el último carrito leído para mostrar el contador del menú.
 */
@Injectable({ providedIn: 'root' })
export class CarritoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/carritos/mio`;

  carrito = signal<CarritoResponse | null>(null);
  cantidadItems = computed(() => this.carrito()?.detalles.reduce((suma, d) => suma + d.cantidad, 0) ?? 0);

  obtener(): Observable<CarritoResponse> {
    return this.http.get<CarritoResponse>(this.url).pipe(tap(c => this.carrito.set(c)));
  }

  agregar(item: CarritoItemRequest): Observable<CarritoResponse> {
    return this.http.post<CarritoResponse>(`${this.url}/items`, item).pipe(tap(c => this.carrito.set(c)));
  }

  cambiarCantidad(detalleId: number, cantidad: number): Observable<CarritoResponse> {
    return this.http.put<CarritoResponse>(`${this.url}/items/${detalleId}`, { cantidad }).pipe(tap(c => this.carrito.set(c)));
  }

  quitar(detalleId: number): Observable<CarritoResponse> {
    return this.http.delete<CarritoResponse>(`${this.url}/items/${detalleId}`).pipe(tap(c => this.carrito.set(c)));
  }

  /** Al generar el pedido el backend deja un carrito nuevo y vacío. */
  vaciarLocal(): void {
    const actual = this.carrito();
    this.carrito.set(actual ? { ...actual, detalles: [], total: 0 } : null);
  }
}
