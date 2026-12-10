import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Aviso, avisoDeError } from '../services/api-error';
import { AvisoBox } from '../shared/aviso/aviso';
import { Icon } from '../shared/icon/icon';

/** Inicio de sesión y registro de clientes. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, AvisoBox, Icon],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  modo = signal<'login' | 'registro'>('login');
  cargando = signal(false);
  aviso = signal<Aviso | null>(null);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  registroForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    documento: ['', [Validators.required, Validators.pattern('^[0-9]{8,11}$')]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(4)]],
    calle: ['', [Validators.required]],
    ciudad: ['', [Validators.required]],
    codigoPostal: ['', [Validators.required]]
  });

  constructor() {
    // El interceptor de errores manda aquí con ?sesion=vencida cuando llega un 401.
    if (inject(ActivatedRoute).snapshot.queryParamMap.get('sesion') === 'vencida') {
      this.aviso.set({ tipo: 'info', titulo: 'Tu sesión terminó', detalle: 'Inicia sesión otra vez para continuar.' });
    }
  }

  cambiarModo(modo: 'login' | 'registro'): void {
    this.modo.set(modo);
    this.aviso.set(null);
  }

  iniciarSesion(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    this.aviso.set(null);

    this.auth.login(this.loginForm.getRawValue()).subscribe({
      next: usuario => {
        this.cargando.set(false);
        this.router.navigateByUrl(this.auth.rutaInicio(usuario.rol));
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'Correo o contraseña incorrectos.'));
      }
    });
  }

  registrarCuenta(): void {
    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }
    this.cargando.set(true);
    this.aviso.set(null);
    const datos = this.registroForm.getRawValue();

    this.auth.signup(datos).subscribe({
      next: () => {
        this.cargando.set(false);
        this.loginForm.patchValue({ email: datos.email, password: '' });
        this.registroForm.reset();
        this.modo.set('login');
        this.aviso.set({ tipo: 'ok', titulo: 'Cuenta creada', detalle: 'Ahora inicia sesión con tu correo y contraseña.' });
      },
      error: err => {
        this.cargando.set(false);
        this.aviso.set(avisoDeError(err, 'No se pudo crear la cuenta. Revisa si el documento o el correo ya existen.'));
      }
    });
  }

  /** true si el campo fue tocado y no es válido (para mostrar el error). */
  invalido(form: 'login' | 'registro', campo: string): boolean {
    const control = form === 'login' ? this.loginForm.get(campo) : this.registroForm.get(campo);
    return !!control && control.invalid && control.touched;
  }
}
