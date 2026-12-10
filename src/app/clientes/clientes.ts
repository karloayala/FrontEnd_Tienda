import { ChangeDetectionStrategy, Component, OnInit, inject, signal, ElementRef, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ClienteResponse, ClienteService } from '../services/cliente.service';
import { AuthService } from '../services/auth.service';
import { Aviso, avisoDeError } from '../services/api-error';
import { AvisoBox } from '../shared/aviso/aviso';
import { Icon } from '../shared/icon/icon';

// Cuenta que dejó la versión anterior de las pruebas de concurrencia.
function esClienteDeConcurrencia(cliente: ClienteResponse): boolean {
  if (cliente.nombre !== 'Prueba Concurrencia') return false;

  const token = /^DOC-([a-f0-9]{8})$/i.exec(cliente.documento)?.[1];
  return token !== undefined && cliente.email.toLowerCase() === 'test-' + token.toLowerCase() + '@test.com';
}

/**
 * Gestión de clientes (EMPLEADO). Registrar usa /api/auth/signup;
 * editar y eliminar usan /api/clientes. Un cliente con pedidos o
 * ventas no se puede eliminar (el backend responde 409).
 */
@Component({
  selector: 'app-clientes',
  imports: [ReactiveFormsModule, AvisoBox, Icon],
  templateUrl: './clientes.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Clientes implements OnInit {
  private fb = inject(FormBuilder);
  private clienteService = inject(ClienteService);
  private authService = inject(AuthService);

  clientes = signal<ClienteResponse[]>([]);
  documentoBusqueda = signal('');
  cargando = signal(true);
  private editor = viewChild<ElementRef<HTMLDialogElement>>('editor');
  guardando = signal(false);
  eliminandoId = signal<number | null>(null);
  editandoId = signal<number | null>(null);
  aviso = signal<Aviso | null>(null);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    documento: ['', [Validators.required, Validators.pattern('^[0-9]{8,11}$')]],
    email: ['', [Validators.required, Validators.email]],
    // Solo se usan al registrar (el backend los pide en el signup).
    password: ['', [Validators.required, Validators.minLength(4)]],
    calle: ['', [Validators.required]],
    ciudad: ['', [Validators.required]],
    codigoPostal: ['', [Validators.required]]
  });

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.cargando.set(true);
    this.clienteService.listarTodos().subscribe({
      next: lista => {
        this.clientes.set(lista.filter(cliente => !esClienteDeConcurrencia(cliente)));
        this.cargando.set(false);
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo cargar la lista de clientes.'));
      }
    });
  }

  buscar(): void {
    const documento = this.documentoBusqueda().trim();
    this.aviso.set(null);
    if (!documento) {
      this.cargar();
      return;
    }
    this.cargando.set(true);
    this.clienteService.buscarPorDocumento(documento).subscribe({
      next: cliente => {
        this.clientes.set(esClienteDeConcurrencia(cliente) ? [] : [cliente]);
        this.cargando.set(false);
      },
      error: err => {
        this.clientes.set([]);
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, `No hay un cliente con el documento ${documento}.`));
      }
    });
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.form.reset();
    this.habilitarCamposDeRegistro(true);
  }

  editar(cliente: ClienteResponse): void {
    this.editandoId.set(cliente.id);
    this.aviso.set(null);
    this.form.reset({ nombre: cliente.nombre, documento: cliente.documento, email: cliente.email });
    // Al editar solo cambian nombre, documento y correo.
    this.habilitarCamposDeRegistro(false);
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const id = this.editandoId();
    this.guardando.set(true);
    this.aviso.set(null);

    const datos = { nombre: v.nombre.trim(), documento: v.documento.trim(), email: v.email.trim() };
    const operacion = id === null
      ? this.authService.signup({ ...datos, password: v.password, calle: v.calle.trim(), ciudad: v.ciudad.trim(), codigoPostal: v.codigoPostal.trim() })
      : this.clienteService.actualizarCliente(id, datos);

    operacion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.editor()?.nativeElement.close();
        this.nuevo();
        this.aviso.set({ tipo: 'ok', titulo: id === null ? `Cliente "${datos.nombre}" registrado` : `Cliente "${datos.nombre}" actualizado` });
        this.cargar();
      },
      error: err => {
        this.guardando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo guardar el cliente. Revisa si el documento o el correo ya existen.'));
      }
    });
  }

  eliminar(cliente: ClienteResponse): void {
    if (!confirm(`¿Eliminar a ${cliente.nombre} (documento ${cliente.documento})?`)) return;
    this.eliminandoId.set(cliente.id);
    this.aviso.set(null);
    this.clienteService.eliminarCliente(cliente.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.aviso.set({ tipo: 'ok', titulo: `Cliente "${cliente.nombre}" eliminado` });
        this.cargar();
      },
      error: err => {
        this.eliminandoId.set(null);
        this.aviso.set(avisoDeError(err, 'No se pudo eliminar el cliente.'));
      }
    });
  }

  invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  private habilitarCamposDeRegistro(habilitar: boolean): void {
    for (const campo of ['password', 'calle', 'ciudad', 'codigoPostal'] as const) {
      const control = this.form.controls[campo];
      if (habilitar) control.enable();
      else control.disable();
    }
  }
}
