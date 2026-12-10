import { HttpErrorResponse } from '@angular/common/http';

/** Mensaje que se muestra en pantalla (éxito, error o información). */
export interface Aviso {
  tipo: 'ok' | 'error' | 'info';
  titulo: string;
  detalle?: string;
}

/**
 * Títulos claros según el código HTTP. El detalle siempre es el texto
 * que manda el backend en `{ "error": "..." }`, tal cual.
 */
const TITULOS: Record<number, string> = {
  0: 'No hay conexión con el servidor',
  400: 'Revisa los datos',
  401: 'Tu sesión terminó',
  403: 'No tienes permiso para esta acción',
  404: 'No lo encontramos',
  409: 'Esta acción ya no es posible',
  422: 'Sin stock suficiente'
};

/** Texto del backend (`{ error }`) o, si no viene, el mensaje por defecto. */
export function mensajeError(err: unknown, porDefecto = 'Ocurrió un error inesperado.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Revisa que el backend esté encendido en http://localhost:8080.';
    const cuerpo = err.error;
    if (cuerpo && typeof cuerpo.error === 'string') return cuerpo.error;
    if (typeof cuerpo === 'string' && cuerpo.trim()) return cuerpo;
  }
  return porDefecto;
}

/**
 * Convierte un error HTTP en un aviso. Para 409 y 422 (los casos de
 * concurrencia) agrega una pista de qué pudo pasar.
 */
export function avisoDeError(err: unknown, porDefecto?: string): Aviso {
  const status = err instanceof HttpErrorResponse ? err.status : -1;
  let detalle = mensajeError(err, porDefecto);
  if (status === 409) detalle += ' Puede que otra persona o pestaña la haya hecho antes. Actualizamos los datos.';
  if (status === 422) detalle += ' Otro cliente se llevó las últimas unidades.';
  return { tipo: 'error', titulo: TITULOS[status] ?? 'No se pudo completar la acción', detalle };
}

export function esError(err: unknown, ...codigos: number[]): boolean {
  return err instanceof HttpErrorResponse && codigos.includes(err.status);
}
