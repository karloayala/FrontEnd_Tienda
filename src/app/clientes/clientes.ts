import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClienteService, ClienteRequest, ClienteResponse } from '../services/cliente.service';
import { AuthService, RegistroClienteRequest } from '../services/auth.service';

@Component({
  selector: 'app-clientes',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  clienteForm: FormGroup;
  mensajeExito = signal<string>('');
  mensajeError = signal<string>('');
  cargando = signal<boolean>(false);

  documentoBusqueda: string = '';
  clientesLista = signal<ClienteResponse[]>([]);
  clienteEditandoId = signal<number | null>(null);

  constructor(
    private fb: FormBuilder,
    private clienteService: ClienteService,
    private authService: AuthService
  ) {
    this.clienteForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      documento: ['', [Validators.required, Validators.pattern('^[0-9]{8,11}$')]],
      email: ['', [Validators.required, Validators.email]],
      password: ['123456', [Validators.required, Validators.minLength(4)]],
      calle: ['Av. Principal 100', [Validators.required]],
      ciudad: ['Lima', [Validators.required]],
      codigoPostal: ['15001', [Validators.required]]
    });
  }

  ngOnInit() {
    this.cargarClientes();
  }

  cargarClientes() {
    this.clienteService.listarTodos().subscribe({
      next: (lista) => this.clientesLista.set(lista),
      error: (err) => {
        console.error('Error al listar clientes:', err);
        this.mensajeError.set('No se pudo cargar la lista de clientes. Verifica que hayas iniciado sesión.');
      }
    });
  }

  guardarCliente() {
    if (this.clienteForm.invalid) {
      this.clienteForm.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.mensajeExito.set('');
    this.mensajeError.set('');

    const idEditando = this.clienteEditandoId();

    if (idEditando !== null) {
      const datosActualizar: ClienteRequest = {
        nombre: this.clienteForm.value.nombre.trim(),
        documento: this.clienteForm.value.documento.trim(),
        email: this.clienteForm.value.email.trim()
      };

      this.clienteService.actualizarCliente(idEditando, datosActualizar).subscribe({
        next: (actualizado) => {
          this.cargando.set(false);
          this.mensajeExito.set(`Cliente #${actualizado.id} actualizado correctamente.`);
          this.cancelarEdicion();
          this.cargarClientes();
        },
        error: (err) => {
          this.cargando.set(false);
          this.mensajeError.set(err.error?.mensaje || err.error?.error || 'Error al actualizar el cliente.');
        }
      });
    } else {
      const nuevoCliente: RegistroClienteRequest = {
        nombre: this.clienteForm.value.nombre.trim(),
        documento: this.clienteForm.value.documento.trim(),
        email: this.clienteForm.value.email.trim(),
        password: this.clienteForm.value.password,
        calle: this.clienteForm.value.calle.trim(),
        ciudad: this.clienteForm.value.ciudad.trim(),
        codigoPostal: this.clienteForm.value.codigoPostal.trim()
      };

      this.authService.signup(nuevoCliente).subscribe({
        next: (res) => {
          this.cargando.set(false);
          this.mensajeExito.set(`Cliente registrado en PostgreSQL con ID #${res.id}.`);
          this.resetFormulario();
          this.cargarClientes();
        },
        error: (err) => {
          this.cargando.set(false);
          this.mensajeError.set(err.error?.mensaje || err.error?.error || 'Error al registrar: verifica si el documento o correo ya existe.');
        }
      });
    }
  }

  seleccionarParaEditar(cliente: ClienteResponse) {
    this.clienteEditandoId.set(cliente.id);
    this.mensajeExito.set('');
    this.mensajeError.set('');
    this.clienteForm.patchValue({
      nombre: cliente.nombre,
      documento: cliente.documento,
      email: cliente.email
    });
  }

  cancelarEdicion() {
    this.clienteEditandoId.set(null);
    this.resetFormulario();
  }

  eliminarCliente(cliente: ClienteResponse) {
    if (!confirm(`¿Seguro que deseas eliminar al cliente "${cliente.nombre}" (DNI: ${cliente.documento})?`)) {
      return;
    }

    this.mensajeExito.set('');
    this.mensajeError.set('');

    this.clienteService.eliminarCliente(cliente.id).subscribe({
      next: () => {
        this.mensajeExito.set(`Cliente "${cliente.nombre}" eliminado correctamente.`);
        this.cargarClientes();
      },
      error: (err) => {
        this.mensajeError.set(err.error?.mensaje || 'No se puede eliminar el cliente porque tiene pedidos o ventas asociadas.');
      }
    });
  }

  buscarCliente() {
    const doc = this.documentoBusqueda.trim();
    if (!doc) {
      this.cargarClientes();
      return;
    }

    this.mensajeExito.set('');
    this.mensajeError.set('');

    this.clienteService.buscarPorDocumento(doc).subscribe({
      next: (encontrado) => {
        this.mensajeExito.set(`Cliente encontrado: ${encontrado.nombre} (ID #${encontrado.id}).`);
        this.clientesLista.set([encontrado]);
      },
      error: (err) => {
        this.mensajeError.set(err.error?.mensaje || `No se encontró ningún cliente con el documento ${doc}.`);
      }
    });
  }

  private resetFormulario() {
    this.clienteForm.reset({
      nombre: '',
      documento: '',
      email: '',
      password: '123456',
      calle: 'Av. Principal 100',
      ciudad: 'Lima',
      codigoPostal: '15001'
    });
  }
}