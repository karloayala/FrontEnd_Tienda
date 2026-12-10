import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService, Rol } from './auth.service';

/**
 * Protege una ruta: exige sesión y, si la ruta declara `data: { roles: [...] }`,
 * que el usuario tenga uno de esos roles. Si no, lo lleva a su pantalla de inicio.
 */
export const authGuard: CanActivateFn = route => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const roles = route.data?.['roles'] as Rol[] | undefined;

  return auth.asegurarSesion().pipe(
    map(usuario => {
      if (!usuario) return router.createUrlTree(['/login']);
      if (roles && !roles.includes(usuario.rol)) return router.createUrlTree([auth.rutaInicio(usuario.rol)]);
      return true;
    })
  );
};

/** Para /login: si ya hay sesión, no tiene sentido volver a entrar. */
export const invitadoGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.asegurarSesion().pipe(
    map(usuario => (usuario ? router.createUrlTree([auth.rutaInicio(usuario.rol)]) : true))
  );
};

/** Ruta vacía: manda a cada usuario a su inicio. */
export const inicioGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.asegurarSesion().pipe(map(usuario => router.createUrlTree([auth.rutaInicio(usuario?.rol)])));
};
