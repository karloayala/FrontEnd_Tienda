import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal, ElementRef, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ProductoRequest, ProductoResponse, ProductoService } from './producto.service';
import { CategoriaResponse } from '../categorias/models/categoria';
import { CategoriaService } from '../categorias/services/categoria-service';
import { Aviso, avisoDeError } from '../services/api-error';
import { AvisoBox } from '../shared/aviso/aviso';
import { Icon } from '../shared/icon/icon';
import { ProductPhoto } from '../shared/product-photo/product-photo';
import { SolesPipe } from '../shared/soles.pipe';

/** CRUD de productos (EMPLEADO): tabla a la izquierda, formulario a la derecha. */
@Component({
  selector: 'app-productos',
  imports: [ReactiveFormsModule, AvisoBox, Icon, ProductPhoto, SolesPipe],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Productos implements OnInit {
  private fb = inject(FormBuilder);
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);

  productos = signal<ProductoResponse[]>([]);
  categorias = signal<CategoriaResponse[]>([]);
  cargando = signal(true);
  private editor = viewChild<ElementRef<HTMLDialogElement>>('editor');
  guardando = signal(false);
  eliminandoId = signal<number | null>(null);
  aviso = signal<Aviso | null>(null);

  /** null = creando un producto nuevo. */
  editandoId = signal<number | null>(null);
  filtroCategoria = signal<number | null>(null);
  busqueda = signal('');

  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    marca: ['', [Validators.required, Validators.minLength(2)]],
    categoriaId: [null as number | null],
    precio: [null as number | null, [Validators.required, Validators.min(0.01), Validators.max(100000)]],
    stock: [null as number | null, [Validators.required, Validators.min(0), Validators.max(100000), Validators.pattern('^[0-9]+$')]]
  });

  productosVisibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const categoria = this.filtroCategoria();
    return this.productos().filter(p =>
      (categoria === null || p.categoriaId === categoria) &&
      (!texto || `${p.nombre} ${p.marca}`.toLowerCase().includes(texto))
    );
  });


  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    forkJoin({ productos: this.productoService.listar(), categorias: this.categoriaService.listar() }).subscribe({
      next: ({ productos, categorias }) => {
        this.productos.set([...productos].sort((a, b) => a.id - b.id));
        this.categorias.set(categorias);
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar los productos.'));
      }
    });
  }

  nombreCategoria(id: number | null): string {
    return this.categorias().find(c => c.id === id)?.nombre ?? 'Sin categoría';
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ nombre: '', marca: '', categoriaId: null, precio: null, stock: null });
    this.aviso.set(null);
  }

  editar(producto: ProductoResponse): void {
    this.editandoId.set(producto.id);
    this.aviso.set(null);
    this.form.setValue({
      nombre: producto.nombre,
      marca: producto.marca,
      categoriaId: producto.categoriaId,
      precio: producto.precio,
      stock: producto.stock
    });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const request: ProductoRequest = {
      nombre: valor.nombre!.trim(),
      marca: valor.marca!.trim(),
      precio: Number(valor.precio),
      stock: Number(valor.stock),
      categoriaId: valor.categoriaId ? Number(valor.categoriaId) : null
    };
    const id = this.editandoId();
    this.guardando.set(true);
    this.aviso.set(null);

    const operacion = id === null ? this.productoService.crear(request) : this.productoService.actualizar(id, request);
    operacion.subscribe({
      next: guardado => {
        this.guardando.set(false);
        this.editor()?.nativeElement.close();
        this.nuevo(); // limpia el formulario (y el aviso anterior)
        this.aviso.set({ tipo: 'ok', titulo: id === null ? `Producto "${guardado.nombre}" registrado` : `Producto "${guardado.nombre}" actualizado` });
        this.cargar();
      },
      error: err => {
        this.guardando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo guardar el producto.'));
      }
    });
  }

  eliminar(producto: ProductoResponse): void {
    if (!confirm(`¿Eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`)) return;
    this.eliminandoId.set(producto.id);
    this.aviso.set(null);
    this.productoService.eliminar(producto.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        if (this.editandoId() === producto.id) this.nuevo();
        this.aviso.set({ tipo: 'ok', titulo: `Producto "${producto.nombre}" eliminado` });
        this.cargar();
      },
      error: err => {
        this.eliminandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo eliminar el producto.'));
      }
    });
  }

  invalido(campo: string): boolean {
    const control = this.form.get(campo);
    return !!control && control.invalid && control.touched;
  }
}
