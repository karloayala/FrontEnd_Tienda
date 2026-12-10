import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CarritoService } from '../services/carrito-service';
import { DetalleCarritoResponse } from '../models/carrito';
import { PedidoService } from '../../pedido/services/pedido-service';
import { Aviso, avisoDeError, esError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { Icon } from '../../shared/icon/icon';
import { ProductPhoto } from '../../shared/product-photo/product-photo';
import { SolesPipe } from '../../shared/soles.pipe';

/**
 * Paso 1 de la compra: revisar el carrito y generar el pedido.
 * Generar el pedido reserva el stock; si otro cliente se llevó la última
 * unidad, el backend responde 422 y se muestra el aviso.
 */
@Component({
  selector: 'app-view-carrito',
  imports: [RouterLink, AvisoBox, Icon, ProductPhoto, SolesPipe],
  templateUrl: './view-carrito.html',
  styleUrl: './view-carrito.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewCarrito implements OnInit {
  carritoService = inject(CarritoService);
  private pedidoService = inject(PedidoService);
  private router = inject(Router);

  cargando = signal(true);
  aviso = signal<Aviso | null>(null);
  /** Línea que se está modificando (bloquea sus botones). */
  actualizandoId = signal<number | null>(null);
  /** true mientras se genera el pedido: el botón queda deshabilitado. */
  generando = signal(false);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.carritoService.obtener().subscribe({
      next: () => this.cargando.set(false),
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo cargar tu carrito.'));
      }
    });
  }

  cambiarCantidad(detalle: DetalleCarritoResponse, cantidad: number): void {
    if (cantidad < 1) {
      this.quitar(detalle);
      return;
    }
    this.actualizandoId.set(detalle.id);
    this.aviso.set(null);
    this.carritoService.cambiarCantidad(detalle.id, cantidad).subscribe({
      next: () => this.actualizandoId.set(null),
      error: err => {
        this.actualizandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo cambiar la cantidad.'));
      }
    });
  }

  quitar(detalle: DetalleCarritoResponse): void {
    this.actualizandoId.set(detalle.id);
    this.aviso.set(null);
    this.carritoService.quitar(detalle.id).subscribe({
      next: () => this.actualizandoId.set(null),
      error: err => {
        this.actualizandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo quitar el producto.'));
      }
    });
  }

  generarPedido(): void {
    if (this.generando()) return;
    this.generando.set(true);
    this.aviso.set(null);

    this.pedidoService.generarDesdeMiCarrito().subscribe({
      next: pedido => {
        this.generando.set(false);
        // El backend deja un carrito nuevo y vacío para seguir comprando.
        this.carritoService.vaciarLocal();
        this.router.navigate(['/pago', pedido.id]);
      },
      error: err => {
        this.generando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo generar el pedido.'));
        if (esError(err, 409, 422)) this.cargar();
      }
    });
  }
}
