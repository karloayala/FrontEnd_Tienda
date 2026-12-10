import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProveedorRequest, ProveedorResponse } from '../models/proveedor';

/** Proveedores (solo EMPLEADO). El backend permite registrar y consultar. */
@Injectable({ providedIn: 'root' })
export class ProveedorService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/proveedores`;

  listar(): Observable<ProveedorResponse[]> {
    return this.http.get<ProveedorResponse[]>(this.url);
  }

  buscarPorNombre(nombre: string): Observable<ProveedorResponse[]> {
    return this.http.get<ProveedorResponse[]>(`${this.url}/buscar`, { params: new HttpParams().set('nombre', nombre) });
  }

  registrar(proveedor: ProveedorRequest): Observable<ProveedorResponse> {
    return this.http.post<ProveedorResponse>(this.url, proveedor);
  }
}
