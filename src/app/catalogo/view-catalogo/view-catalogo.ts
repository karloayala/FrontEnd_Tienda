import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ProductoResponse, ProductoService } from '../../productos/producto.service';
import { CategoriaResponse } from '../../categorias/models/categoria';
import { CategoriaService } from '../../categorias/services/categoria-service';
import { CarritoService } from '../../carrito/services/carrito-service';
import { ToastService } from '../../shared/toast/toast.service';
import { Aviso, avisoDeError, esError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { Icon } from '../../shared/icon/icon';
import { ProductPhoto } from '../../shared/product-photo/product-photo';
import { SolesPipe } from '../../shared/soles.pipe';

/** Catálogo del cliente: productos por categoría y botón para agregar al carrito. */
@Component({
  selector: 'app-view-catalogo',
  imports: [AvisoBox, Icon, ProductPhoto, SolesPipe],
  templateUrl: './view-catalogo.html',
  styleUrl: './view-catalogo.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewCatalogo implements OnInit {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  private carritoService = inject(CarritoService);
  private toast = inject(ToastService);

  productos = signal<ProductoResponse[]>([]);
  categorias = signal<CategoriaResponse[]>([]);
  cargando = signal(true);
  aviso = signal<Aviso | null>(null);

  /** null = todas las categorías. */
  categoriaSeleccionada = signal<number | null>(null);
  busqueda = signal('');
  /** Producto que se está agregando (evita doble clic). */
  agregandoId = signal<number | null>(null);

  productosVisibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const categoria = this.categoriaSeleccionada();
    return this.productos().filter(p =>
      (categoria === null || p.categoriaId === categoria) &&
      (!texto || `${p.nombre} ${p.marca}`.toLowerCase().includes(texto))
    );
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    forkJoin({ productos: this.productoService.listar(), categorias: this.categoriaService.listar() }).subscribe({
      next: ({ productos, categorias }) => {
        this.productos.set(productos);
        this.categorias.set(categorias);
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo cargar el catálogo.'));
      }
    });
  }

  nombreCategoria(id: number | null): string {
    return this.categorias().find(c => c.id === id)?.nombre ?? 'Sin categoría';
  }

  agregar(producto: ProductoResponse): void {
    if (this.agregandoId() !== null) return;
    this.agregandoId.set(producto.id);
    this.aviso.set(null);

    this.carritoService.agregar({ productoId: producto.id, cantidad: 1 }).subscribe({
      next: () => {
        this.agregandoId.set(null);
        this.toast.mostrar({ mensaje: `${producto.nombre} agregado a tu carrito`, accion: { texto: 'Ver carrito', ruta: '/carrito' } });
      },
      error: err => {
        this.agregandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo agregar el producto.'));
        // Si se acabó el stock, se recarga para mostrar el dato real.
        if (esError(err, 409, 422)) this.cargar();
      }
    });
  }
}
