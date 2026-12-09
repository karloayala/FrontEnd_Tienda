import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  modo: 'login' | 'registro' = 'login';
  loginForm: FormGroup;
  registroForm: FormGroup;

  mensajeExito: string = '';
  mensajeError: string = '';
  cargando: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });

    this.registroForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      documento: ['', [Validators.required, Validators.pattern('^[0-9]{8,11}$')]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      calle: ['', [Validators.required]],
      ciudad: ['', [Validators.required]],
      codigoPostal: ['', [Validators.required]]
    });
  }

  cambiarModo(nuevoModo: 'login' | 'registro') {
    this.modo = nuevoModo;
    this.mensajeExito = '';
    this.mensajeError = '';
  }

  iniciarSesion() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: (usuario) => {
        this.cargando = false;
        this.mensajeExito = `Bienvenido, ${usuario.nombre} (${usuario.rol}).`;
        this.router.navigate(['/clientes']);
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err.error?.error || 'Correo o contraseña incorrectos.';
      }
    });
  }

  registrarCuenta() {
    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.mensajeError = '';
    this.mensajeExito = '';

    this.authService.signup(this.registroForm.value).subscribe({
      next: (res) => {
        this.cargando = false;
        this.mensajeExito = `Cuenta creada (ID #${res.id}). Ahora inicia sesión con tu correo y contraseña.`;
        this.loginForm.patchValue({ email: this.registroForm.value.email });
        this.registroForm.reset();
        this.modo = 'login';
      },
      error: (err) => {
        this.cargando = false;
        this.mensajeError = err.error?.mensaje || err.error?.error || 'No se pudo registrar la cuenta. Verifica si el DNI o correo ya existe.';
      }
    });
  }
}