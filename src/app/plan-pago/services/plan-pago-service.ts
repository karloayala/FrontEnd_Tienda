import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PlanPagoResponse, SimulacionPlanResponse } from '../models/plan-pago-response';

/**
 * El plan de pago ya no se registra desde el frontend: lo crea el backend
 * al finalizar la compra. Aquí solo se simula y se consulta.
 */
@Injectable({ providedIn: 'root' })
export class PlanPagoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/planes-pago`;

  /** Montos de cada cuota para un pedido, sin guardar nada. */
  simular(pedidoId: number, cantCuotas: number): Observable<SimulacionPlanResponse> {
    const params = new HttpParams().set('pedidoId', pedidoId).set('cantCuotas', cantCuotas);
    return this.http.get<SimulacionPlanResponse>(`${this.url}/simulacion`, { params });
  }

  /** Plan y cuotas de una venta. */
  porVenta(ventaId: number): Observable<PlanPagoResponse> {
    return this.http.get<PlanPagoResponse>(`${this.url}/venta/${ventaId}`);
  }
}
