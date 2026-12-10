import { Routes } from '@angular/router';
import { authGuard, inicioGuard, invitadoGuard } from './services/auth.guard';
import { Login } from './login/login';
import { ViewCatalogo } from './catalogo/view-catalogo/view-catalogo';
import { ViewCarrito } from './carrito/view-carrito/view-carrito';
import { ViewPago } from './plan-pago/view-pago/view-pago';
import { ViewMisPedidos } from './pedido/view-mis-pedidos/view-mis-pedidos';
import { ViewMisCompras } from './venta/view-mis-compras/view-mis-compras';
import { Productos } from './productos/productos';
import { ViewCategorias } from './categorias/view-categorias/view-categorias';
import { ViewPedidos } from './pedido/view-pedidos/view-pedidos';
import { ViewVentas } from './venta/view-ventas/view-ventas';
import { ViewProveedores } from './proveedores/view-proveedores/view-proveedores';
import { ViewCompras } from './compras/view-compras/view-compras';
import { Clientes } from './clientes/clientes';

const CLIENTE = { roles: ['CLIENTE'] };
const EMPLEADO = { roles: ['EMPLEADO'] };

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [inicioGuard], children: [] },
  { path: 'login', component: Login, canActivate: [invitadoGuard], title: 'Iniciar sesión · TechNova' },

  // Flujo del cliente (lineal, nunca espera a un empleado)
  { path: 'catalogo', component: ViewCatalogo, canActivate: [authGuard], data: CLIENTE, title: 'Catálogo · TechNova' },
  { path: 'carrito', component: ViewCarrito, canActivate: [authGuard], data: CLIENTE, title: 'Mi carrito · TechNova' },
  { path: 'pago/:pedidoId', component: ViewPago, canActivate: [authGuard], data: CLIENTE, title: 'Pago · TechNova' },
  { path: 'mis-pedidos', component: ViewMisPedidos, canActivate: [authGuard], data: CLIENTE, title: 'Mis pedidos · TechNova' },
  { path: 'mis-compras', component: ViewMisCompras, canActivate: [authGuard], data: CLIENTE, title: 'Mis compras · TechNova' },

  // Panel del empleado
  { path: 'productos', component: Productos, canActivate: [authGuard], data: EMPLEADO, title: 'Productos · TechNova' },
  { path: 'categorias', component: ViewCategorias, canActivate: [authGuard], data: EMPLEADO, title: 'Categorías · TechNova' },
  { path: 'pedidos', component: ViewPedidos, canActivate: [authGuard], data: EMPLEADO, title: 'Pedidos · TechNova' },
  { path: 'ventas', component: ViewVentas, canActivate: [authGuard], data: EMPLEADO, title: 'Ventas · TechNova' },
  { path: 'proveedores', component: ViewProveedores, canActivate: [authGuard], data: EMPLEADO, title: 'Proveedores · TechNova' },
  { path: 'compras', component: ViewCompras, canActivate: [authGuard], data: EMPLEADO, title: 'Compras · TechNova' },
  { path: 'clientes', component: Clientes, canActivate: [authGuard], data: EMPLEADO, title: 'Clientes · TechNova' },

  { path: '**', redirectTo: '' }
];
