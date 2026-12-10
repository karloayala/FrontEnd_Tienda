import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal, ElementRef, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { forkJoin, startWith } from 'rxjs';
import { CompraService } from '../services/compra-service';
import { CompraResponse } from '../models/compra';
import { ProveedorService } from '../../proveedores/services/proveedor-service';
import { ProveedorResponse } from '../../proveedores/models/proveedor';
import { ProductoResponse, ProductoService } from '../../productos/producto.service';
import { Aviso, avisoDeError } from '../../services/api-error';
import { AvisoBox } from '../../shared/aviso/aviso';
import { EstadoBadge } from '../../shared/estado-badge/estado-badge';
import { Icon } from '../../shared/icon/icon';
import { SolesPipe } from '../../shared/soles.pipe';

/**
 * Compras de abastecimiento (EMPLEADO). Al registrar una compra,
 * el backend suma la cantidad comprada al stock de cada producto.
 */
@Component({
  selector: 'app-view-compras',
  imports: [DatePipe, ReactiveFormsModule, AvisoBox, EstadoBadge, Icon, SolesPipe],
  templateUrl: './view-compras.html',
  styleUrl: './view-compras.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ViewCompras implements OnInit {
  private fb = inject(FormBuilder);
  private compraService = inject(CompraService);
  private proveedorService = inject(ProveedorService);
  private productoService = inject(ProductoService);

  compras = signal<CompraResponse[]>([]);
  proveedores = signal<ProveedorResponse[]>([]);
  productos = signal<ProductoResponse[]>([]);
  /** null = todas las compras (el backend las registra como RECIBIDO). */
  filtroProveedor = signal<number | null>(null);
  cargando = signal(true);
  private editor = viewChild<ElementRef<HTMLDialogElement>>('editor');
  guardando = signal(false);
  aviso = signal<Aviso | null>(null);

  form = this.fb.group({
    proveedorId: [null as number | null, Validators.required],
    detalles: this.fb.array([this.nuevaLinea()])
  });

  get lineas(): FormArray {
    return this.form.controls.detalles;
  }

  /** Total de la compra que se está registrando (se recalcula al escribir). */
  private valorForm = toSignal(this.form.valueChanges.pipe(startWith(this.form.value)));
  totalForm = computed(() =>
    (this.valorForm()?.detalles ?? []).reduce((suma, d) => suma + (Number(d?.cantidad) || 0) * (Number(d?.precioUnitario) || 0), 0)
  );

  ngOnInit(): void {
    forkJoin({ proveedores: this.proveedorService.listar(), productos: this.productoService.listar() }).subscribe({
      next: ({ proveedores, productos }) => {
        this.proveedores.set(proveedores);
        this.productos.set(productos);
      },
      error: err => this.aviso.set(avisoDeError(err, 'No se pudieron cargar proveedores y productos.'))
    });
    this.cargarCompras();
  }

  cargarCompras(): void {
    const proveedorId = this.filtroProveedor();
    const consulta = proveedorId ? this.compraService.porProveedor(proveedorId) : this.compraService.porEstado('RECIBIDO');
    this.cargando.set(true);
    consulta.subscribe({
      next: compras => {
        this.compras.set([...compras].sort((a, b) => b.id - a.id));
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudieron cargar las compras.'));
      }
    });
  }

  filtrar(valor: string): void {
    this.filtroProveedor.set(valor ? Number(valor) : null);
    this.cargarCompras();
  }

  nombreProveedor(id: number): string {
    return this.proveedores().find(p => p.id === id)?.nombre ?? `Proveedor #${id}`;
  }

  agregarLinea(): void {
    this.lineas.push(this.nuevaLinea());
  }

  quitarLinea(indice: number): void {
    if (this.lineas.length > 1) this.lineas.removeAt(indice);
  }

  registrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.aviso.set(null);
    this.compraService.registrar({
      proveedorId: Number(valor.proveedorId),
      detalles: valor.detalles.map(d => ({
        productoId: Number(d.productoId),
        cantidad: Number(d.cantidad),
        precioUnitario: Number(d.precioUnitario)
      }))
    }).subscribe({
      next: compra => {
        this.guardando.set(false);
        this.editor()?.nativeElement.close();
        this.lineas.clear();
        this.lineas.push(this.nuevaLinea());
        this.form.reset();
        this.aviso.set({ tipo: 'ok', titulo: `Compra #${compra.id} registrada`, detalle: 'El stock de los productos ya se actualizó.' });
        this.cargarCompras();
        // Se recargan los productos para ver el stock nuevo en el selector.
        this.productoService.listar().subscribe(p => this.productos.set(p));
      },
      error: err => {
        this.guardando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo registrar la compra.'));
      }
    });
  }

  private nuevaLinea() {
    return this.fb.group({
      productoId: [null as number | null, Validators.required],
      cantidad: [1 as number | null, [Validators.required, Validators.min(1), Validators.pattern('^[0-9]+$')]],
      precioUnitario: [null as number | null, [Validators.required, Validators.min(0.01)]]
    });
  }
}
