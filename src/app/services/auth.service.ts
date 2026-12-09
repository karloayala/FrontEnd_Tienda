import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, switchMap, map, catchError, of } from 'rxjs';
import { environment } from '../../environments/environment.development';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegistroClienteRequest {
  nombre: string;
  documento: string;
  password: string;
  email: string;
  calle: string;
  ciudad: string;
  codigoPostal: string;
}

export interface AuthResponse {
  id: number;
  nombre: string;
  email: string;
  rol: 'CLIENTE' | 'EMPLEADO';
}

export interface CsrfTokenResponse {
  token: string;
  headerName: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;
  usuarioActual = signal<AuthResponse | null>(null);

  constructor(private http: HttpClient) {}

  obtenerCsrf(): Observable<CsrfTokenResponse> {
    return this.http.get<CsrfTokenResponse>(`${this.apiUrl}/csrf`, {
      withCredentials: true
    });
  }

  login(datos: LoginRequest): Observable<AuthResponse> {
    return this.obtenerCsrf().pipe(
      switchMap(csrf =>
        this.http.post<AuthResponse>(`${this.apiUrl}/login`, datos, {
          withCredentials: true,
          headers: { [csrf.headerName]: csrf.token }
        })
      ),
      tap(usuario => this.usuarioActual.set(usuario))
    );
  }

  signup(datos: RegistroClienteRequest): Observable<any> {
    return this.obtenerCsrf().pipe(
      switchMap(csrf =>
        this.http.post(`${this.apiUrl}/signup`, datos, {
          withCredentials: true,
          headers: { [csrf.headerName]: csrf.token }
        })
      )
    );
  }

  cargarSesionActual(): Observable<AuthResponse | null> {
    return this.http.get<AuthResponse>(`${this.apiUrl}/me`, {
      withCredentials: true
    }).pipe(
      tap(usuario => this.usuarioActual.set(usuario)),
      catchError(() => {
        this.usuarioActual.set(null);
        return of(null);
      })
    );
  }

  logout(): Observable<void> {
    return this.obtenerCsrf().pipe(
      switchMap(csrf =>
        this.http.post<void>(`${this.apiUrl}/logout`, {}, {
          withCredentials: true,
          headers: { [csrf.headerName]: csrf.token }
        })
      ),
      tap(() => this.usuarioActual.set(null))
    );
  }
}