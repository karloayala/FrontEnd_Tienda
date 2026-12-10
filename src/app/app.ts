import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { CarritoService } from './carrito/services/carrito-service';
import { Icon, NombreIcono } from './shared/icon/icon';
import { ToastHost } from './shared/toast/toast';

interface EnlaceMenu {
  ruta: string;
  texto: string;
  icono: NombreIcono;
}

interface GrupoMenu {
  titulo: string;
  enlaces: EnlaceMenu[];
}

/** Menú lateral según el rol. */
const MENU_CLIENTE: GrupoMenu[] = [
  { titulo: 'Tienda', enlaces: [
    { ruta: '/catalogo', texto: 'Catálogo', icono: 'grid' },
    { ruta: '/carrito', texto: 'Mi carrito', icono: 'cart' }
  ] },
  { titulo: 'Mi cuenta', enlaces: [
    { ruta: '/mis-pedidos', texto: 'Mis pedidos', icono: 'receipt' },
    { ruta: '/mis-compras', texto: 'Mis compras', icono: 'wallet' }
  ] }
];

const MENU_EMPLEADO: GrupoMenu[] = [
  { titulo: 'Catálogos', enlaces: [
    { ruta: '/productos', texto: 'Productos', icono: 'package' },
    { ruta: '/categorias', texto: 'Categorías', icono: 'tag' }
  ] },
  { titulo: 'Ventas', enlaces: [
    { ruta: '/pedidos', texto: 'Pedidos', icono: 'receipt' },
    { ruta: '/ventas', texto: 'Ventas', icono: 'cash' },
    { ruta: '/clientes', texto: 'Clientes', icono: 'users' }
  ] },
  { titulo: 'Abastecimiento', enlaces: [
    { ruta: '/proveedores', texto: 'Proveedores', icono: 'truck' },
    { ruta: '/compras', texto: 'Compras', icono: 'warehouse' }
  ] }
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, ToastHost],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App {
  auth = inject(AuthService);
  carrito = inject(CarritoService);
  private router = inject(Router);

  constructor() {
    // Cuando entra un cliente, se lee su carrito para mostrar el contador del menú.
    effect(() => {
      if (this.auth.esCliente()) this.carrito.obtener().subscribe({ error: () => {} });
    });
  }

  menu(): GrupoMenu[] {
    return this.auth.esEmpleado() ? MENU_EMPLEADO : MENU_CLIENTE;
  }

  iniciales(nombre: string): string {
    return nombre.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  }

  cerrarSesion(): void {
    this.auth.logout().subscribe(() => {
      this.carrito.carrito.set(null);
      this.router.navigate(['/login']);
    });
  }
}
