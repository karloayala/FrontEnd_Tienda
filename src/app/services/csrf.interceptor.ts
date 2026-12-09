import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { switchMap } from 'rxjs';
import { AuthService } from './auth.service';

export const csrfInterceptor: HttpInterceptorFn = (req, next) => {
  const reqConCredenciales = req.clone({ withCredentials: true });
  const esMutacion = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method.toUpperCase());
  const esRutaAuth = req.url.includes('/api/auth/');

  if (!esMutacion || esRutaAuth) {
    return next(reqConCredenciales);
  }

  const authService = inject(AuthService);
  return authService.obtenerCsrf().pipe(
    switchMap(csrf => {
      const reqConCsrf = reqConCredenciales.clone({
        setHeaders: { [csrf.headerName]: csrf.token }
      });
      return next(reqConCsrf);
    })
  );
};