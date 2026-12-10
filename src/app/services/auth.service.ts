import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, shareReplay, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type Rol = 'CLIENTE' | 'EMPLEADO';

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
  rol: Rol;
}

export interface CsrfTokenResponse {
  token: string;
  headerName: string;
}

/**
 * Sesión del usuario (cookie de Spring Security + token CSRF).
 * Todas las peticiones salen con withCredentials gracias a csrfInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  /** Usuario con sesión, o null si no ha iniciado sesión. */
  usuarioActual = signal<AuthResponse | null>(null);
  esEmpleado = computed(() => this.usuarioActual()?.rol === 'EMPLEADO');
  esCliente = computed(() => this.usuarioActual()?.rol === 'CLIENTE');

  /** Consulta de /me compartida, para no repetirla en cada navegación. */
  private sesion$: Observable<AuthResponse | null> | null = null;

  obtenerCsrf(): Observable<CsrfTokenResponse> {
    return this.http.get<CsrfTokenResponse>(`${this.apiUrl}/csrf`, { withCredentials: true });
  }

  /** Inicia sesión. Pide un token CSRF antes, porque el login es un POST. */
  login(datos: LoginRequest): Observable<AuthResponse> {
    return this.obtenerCsrf().pipe(
      switchMap(csrf =>
        this.http.post<AuthResponse>(`${this.apiUrl}/login`, datos, {
          withCredentials: true,
          headers: { [csrf.headerName]: csrf.token }
        })
      ),
      tap(usuario => this.guardarSesion(usuario))
    );
  }

  signup(datos: RegistroClienteRequest): Observable<{ id: number }> {
    return this.obtenerCsrf().pipe(
      switchMap(csrf =>
        this.http.post<{ id: number }>(`${this.apiUrl}/signup`, datos, {
          withCredentials: true,
          headers: { [csrf.headerName]: csrf.token }
        })
      )
    );
  }

  /**
   * Devuelve el usuario con sesión. La primera vez pregunta a /me;
   * después responde desde memoria. Lo usan los guards de las rutas.
   */
  asegurarSesion(): Observable<AuthResponse | null> {
    if (!this.sesion$) {
      this.sesion$ = this.http.get<AuthResponse>(`${this.apiUrl}/me`, { withCredentials: true }).pipe(
        tap(usuario => this.usuarioActual.set(usuario)),
        catchError(() => {
          this.usuarioActual.set(null);
          return of(null);
        }),
        shareReplay(1)
      );
    }
    return this.sesion$;
  }

  logout(): Observable<void> {
    return this.obtenerCsrf().pipe(
      switchMap(csrf =>
        this.http.post<void>(`${this.apiUrl}/logout`, {}, {
          withCredentials: true,
          headers: { [csrf.headerName]: csrf.token }
        })
      ),
      // Aunque el backend falle, en el navegador la sesión se da por cerrada.
      catchError(() => of(undefined)),
      map(() => this.limpiarSesion())
    );
  }

  /** Olvida la sesión local (logout o respuesta 401 del backend). */
  limpiarSesion(): void {
    this.usuarioActual.set(null);
    this.sesion$ = of(null);
  }

  /** Pantalla de inicio de cada rol. */
  rutaInicio(rol: Rol | undefined = this.usuarioActual()?.rol): string {
    if (rol === 'EMPLEADO') return '/productos';
    if (rol === 'CLIENTE') return '/catalogo';
    return '/login';
  }

  private guardarSesion(usuario: AuthResponse): void {
    this.usuarioActual.set(usuario);
    this.sesion$ = of(usuario);
  }
}
