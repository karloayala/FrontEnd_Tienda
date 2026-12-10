import { ChangeDetectionStrategy, Component, OnInit, inject, signal, ElementRef, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { ProveedorService } from '../services/proveedor-service';
import { ProveedorResponse } from '../models/proveedor';
import { Aviso, avisoDeError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { Icon } from '../../shared/icon/icon';

/** Proveedores (EMPLEADO): listar, buscar por nombre y registrar. */
@Component({
  selector: 'app-view-proveedores',
  imports: [ReactiveFormsModule, AvisoBox, Icon],
  templateUrl: './view-proveedores.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewProveedores implements OnInit {
  private fb = inject(FormBuilder);
  private proveedorService = inject(ProveedorService);

  proveedores = signal<ProveedorResponse[]>([]);
  busqueda = signal('');
  cargando = signal(true);
  private editor = viewChild<ElementRef<HTMLDialogElement>>('editor');
  guardando = signal(false);
  aviso = signal<Aviso | null>(null);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    contacto: ['', [Validators.required]],
    telefono: ['', [Validators.required, Validators.pattern('^[0-9+ ]{6,15}$')]]
  });

  ngOnInit(): void {
    this.buscar();
  }

  /** Sin texto lista todos; con texto usa /buscar?nombre=. */
  buscar(): void {
    const texto = this.busqueda().trim();
    const consulta: Observable<ProveedorResponse[]> = texto
      ? this.proveedorService.buscarPorNombre(texto)
      : this.proveedorService.listar();
    this.cargando.set(true);
    consulta.subscribe({
      next: lista => {
        this.proveedores.set(lista);
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar los proveedores.'));
      }
    });
  }

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.aviso.set(null);
    this.proveedorService.registrar({
      nombre: valor.nombre.trim(),
      contacto: valor.contacto.trim(),
      telefono: valor.telefono.trim()
    }).subscribe({
      next: proveedor => {
        this.guardando.set(false);
        this.editor()?.nativeElement.close();
        this.form.reset();
        this.aviso.set({ tipo: 'ok', titulo: `Proveedor "${proveedor.nombre}" registrado` });
        this.busqueda.set('');
        this.buscar();
      },
      error: err => {
        this.guardando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo registrar el proveedor.'));
      }
    });
  }

  invalido(campo: 'nombre' | 'contacto' | 'telefono'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }
}
