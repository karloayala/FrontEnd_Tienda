import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagoRequest, PagoResponse } from '../models/pago';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/pagos`;

  /** Paga una cuota pendiente (la siguiente en orden). */
  pagarCuota(request: PagoRequest): Observable<PagoResponse> {
    return this.http.post<PagoResponse>(this.url, request);
  }
}
