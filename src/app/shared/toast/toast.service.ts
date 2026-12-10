import { Injectable, signal } from '@angular/core';

export interface Toast {
  mensaje: string;
  /** Texto y ruta de un botón opcional, por ejemplo "Ver carrito". */
  accion?: { texto: string; ruta: string };
}

/** Notificación breve que aparece abajo de la pantalla y se cierra sola. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  actual = signal<Toast | null>(null);
  private temporizador?: ReturnType<typeof setTimeout>;

  mostrar(toast: Toast, duracionMs = 3000): void {
    this.actual.set(toast);
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => this.cerrar(), duracionMs);
  }

  cerrar(): void {
    this.actual.set(null);
  }
}
