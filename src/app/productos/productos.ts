import { CommonModule } from '@angular/common';
import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductoRequest, ProductoResponse, ProductoService } from './producto.service';

interface ProductoPreview extends ProductoRequest {
  valorTotalLote: number;
  estadoStock: 'Stock Crítico' | 'Stock Moderado' | 'Stock Óptimo';
}

@Component({
  selector: 'app-productos',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {
  productoForm: FormGroup;

  productos = signal<ProductoResponse[]>([]);
  cargando = signal(false);
  guardando = signal(false);
  eliminandoId = signal<number | null>(null);
  mensajeExito = signal('');
  mensajeError = signal('');
  modalProductoAbierto = signal(false);
  productoParaConfirmar = signal<ProductoPreview | null>(null);
  productoEditandoId = signal<number | null>(null);

  constructor(
    private fb: FormBuilder,
    private productoService: ProductoService,
  ) {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      marca: ['', [Validators.required, Validators.minLength(2)]],
      precio: [
        null as number | null,
        [Validators.required, Validators.min(0.1), Validators.max(50000)],
      ],
      stock: [
        null as number | null,
        [
          Validators.required,
          Validators.min(1),
          Validators.max(1000),
          Validators.pattern('^[0-9]+$'),
        ],
      ],
      categoriaId: [null as number | null, [Validators.min(1), Validators.pattern('^[0-9]+$')]],
    });
  }

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.cargando.set(true);
    this.mensajeError.set('');
    this.productoService.listar().subscribe({
      next: (productos) => {
        this.productos.set(productos);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.mensajeError.set(this.mensajeApi(error, 'No se pudieron cargar los productos.'));
      },
    });
  }

  abrirModalProducto(): void {
    if (this.productoForm.invalid) {
      this.productoForm.markAllAsTouched();
      return;
    }

    const form = this.productoForm.getRawValue();
    const precio = Number(form.precio);
    const stock = Number(form.stock);
    const estadoStock =
      stock <= 5 ? 'Stock Crítico' : stock <= 15 ? 'Stock Moderado' : 'Stock Óptimo';

    this.productoParaConfirmar.set({
      nombre: String(form.nombre).trim(),
      marca: String(form.marca).trim(),
      precio,
      stock,
      categoriaId: form.categoriaId ? Number(form.categoriaId) : null,
      valorTotalLote: precio * stock,
      estadoStock,
    });
    this.modalProductoAbierto.set(true);
  }

  cerrarModalProducto(): void {
    this.modalProductoAbierto.set(false);
  }

  confirmarRegistroProducto(): void {
    const producto = this.productoParaConfirmar();
    if (!producto || this.guardando()) {
      return;
    }

    const request: ProductoRequest = {
      nombre: producto.nombre,
      marca: producto.marca,
      precio: producto.precio,
      stock: producto.stock,
      categoriaId: producto.categoriaId,
    };
    const id = this.productoEditandoId();

    this.guardando.set(true);
    this.mensajeExito.set('');
    this.mensajeError.set('');

    const operacion =
      id === null
        ? this.productoService.crear(request)
        : this.productoService.actualizar(id, request);

    operacion.subscribe({
      next: (guardado) => {
        this.guardando.set(false);
        this.modalProductoAbierto.set(false);
        this.productoParaConfirmar.set(null);
        this.productoEditandoId.set(null);
        this.resetFormulario();
        this.mensajeExito.set(
          id === null
            ? `Producto "${guardado.nombre}" registrado correctamente.`
            : `Producto "${guardado.nombre}" actualizado correctamente.`,
        );
        this.cargarProductos();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando.set(false);
        this.mensajeError.set(this.mensajeApi(error, 'No se pudo guardar el producto.'));
      },
    });
  }

  seleccionarParaEditar(producto: ProductoResponse): void {
    this.productoEditandoId.set(producto.id);
    this.mensajeError.set('');
    this.mensajeExito.set('');
    this.productoForm.patchValue({
      nombre: producto.nombre,
      marca: producto.marca,
      precio: producto.precio,
      stock: producto.stock,
      categoriaId: producto.categoriaId,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarEdicion(): void {
    this.productoEditandoId.set(null);
    this.resetFormulario();
    this.mensajeError.set('');
  }

  eliminarProducto(producto: ProductoResponse): void {
    if (!confirm(`¿Seguro que deseas eliminar "${producto.nombre}"?`)) {
      return;
    }

    this.eliminandoId.set(producto.id);
    this.mensajeExito.set('');
    this.mensajeError.set('');
    this.productoService.eliminar(producto.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.mensajeExito.set(`Producto "${producto.nombre}" eliminado correctamente.`);
        this.cargarProductos();
      },
      error: (error: HttpErrorResponse) => {
        this.eliminandoId.set(null);
        this.mensajeError.set(this.mensajeApi(error, 'No se pudo eliminar el producto.'));
      },
    });
  }

  private resetFormulario(): void {
    this.productoForm.reset({
      nombre: '',
      marca: '',
      precio: null,
      stock: null,
      categoriaId: null,
    });
  }

  private mensajeApi(error: HttpErrorResponse, mensajePredeterminado: string): string {
    const detalle = error.error?.error ?? error.error?.mensaje;
    if (typeof detalle === 'string') {
      return detalle;
    }
    if (error.status === 401) {
      return 'Tu sesión expiró o no has iniciado sesión. Inicia sesión y vuelve a intentarlo.';
    }
    if (error.status === 403) {
      return 'No tienes permisos para esta operación. Para crear, editar o eliminar productos necesitas una cuenta de empleado.';
    }
    return mensajePredeterminado;
  }
}
