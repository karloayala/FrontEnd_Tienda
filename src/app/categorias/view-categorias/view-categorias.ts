import { ChangeDetectionStrategy, Component, OnInit, inject, signal, ElementRef, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { CategoriaService } from '../services/categoria-service';
import { CategoriaResponse } from '../models/categoria';
import { ProductoService } from '../../productos/producto.service';
import { Aviso, avisoDeError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { Icon } from '../../shared/icon/icon';

/**
 * CRUD de categorías (EMPLEADO). El nombre es único y tiene de 3 a 60 caracteres.
 * Una categoría con productos no se puede eliminar (el backend responde 409).
 */
@Component({
  selector: 'app-view-categorias',
  imports: [ReactiveFormsModule, AvisoBox, Icon],
  templateUrl: './view-categorias.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewCategorias implements OnInit {
  private fb = inject(FormBuilder);
  private categoriaService = inject(CategoriaService);
  private productoService = inject(ProductoService);

  categorias = signal<CategoriaResponse[]>([]);
  /** Cuántos productos tiene cada categoría (para avisar antes de eliminar). */
  productosPorCategoria = signal<Record<number, number>>({});
  cargando = signal(true);
  private editor = viewChild<ElementRef<HTMLDialogElement>>('editor');
  guardando = signal(false);
  eliminandoId = signal<number | null>(null);
  editandoId = signal<number | null>(null);
  aviso = signal<Aviso | null>(null);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60)]],
    descripcion: ['', [Validators.maxLength(255)]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    forkJoin({ categorias: this.categoriaService.listar(), productos: this.productoService.listar() }).subscribe({
      next: ({ categorias, productos }) => {
        const conteo: Record<number, number> = {};
        for (const p of productos) if (p.categoriaId != null) conteo[p.categoriaId] = (conteo[p.categoriaId] ?? 0) + 1;
        this.categorias.set([...categorias].sort((a, b) => a.nombre.localeCompare(b.nombre)));
        this.productosPorCategoria.set(conteo);
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar las categorías.'));
      }
    });
  }

  cantidad(id: number): number {
    return this.productosPorCategoria()[id] ?? 0;
  }

  nueva(): void {
    this.editandoId.set(null);
    this.form.reset();
    this.aviso.set(null);
  }

  editar(categoria: CategoriaResponse): void {
    this.editandoId.set(categoria.id);
    this.aviso.set(null);
    this.form.setValue({ nombre: categoria.nombre, descripcion: categoria.descripcion ?? '' });
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    const request = { nombre: valor.nombre.trim(), descripcion: valor.descripcion.trim() };
    const id = this.editandoId();
    this.guardando.set(true);
    this.aviso.set(null);

    const operacion = id === null ? this.categoriaService.crear(request) : this.categoriaService.actualizar(id, request);
    operacion.subscribe({
      next: guardada => {
        this.guardando.set(false);
        this.editor()?.nativeElement.close();
        this.nueva();
        this.aviso.set({ tipo: 'ok', titulo: id === null ? `Categoría "${guardada.nombre}" creada` : `Categoría "${guardada.nombre}" actualizada` });
        this.cargar();
      },
      error: err => {
        this.guardando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo guardar la categoría.'));
      }
    });
  }

  eliminar(categoria: CategoriaResponse): void {
    if (!confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return;
    this.eliminandoId.set(categoria.id);
    this.aviso.set(null);
    this.categoriaService.eliminar(categoria.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        if (this.editandoId() === categoria.id) this.nueva();
        this.aviso.set({ tipo: 'ok', titulo: `Categoría "${categoria.nombre}" eliminada` });
        this.cargar();
      },
      error: err => {
        this.eliminandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo eliminar la categoría.'));
      }
    });
  }

  invalido(campo: 'nombre' | 'descripcion'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }
}
