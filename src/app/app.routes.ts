import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Clientes } from './clientes/clientes';
import { Productos } from './productos/productos';
import { Pagos } from './plan-pago/pagos/pagos';
import { ViewPlanPago } from './plan-pago/view-plan-pago/view-plan-pago';
import { ViewPlanPagoNuevo } from './plan-pago/view-plan-pago-nuevo/view-plan-pago-nuevo';
import { ViewPedidos } from './pedido/view-pedidos/view-pedidos';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login, title: 'Iniciar Sesión' },
  { path: 'clientes', component: Clientes, title: 'Gestión de Clientes' },
  { path: 'productos', component: Productos, title: 'Gestión de Productos' },
  { path: 'pagos', component: Pagos, title: 'Pagos' },
  { path: 'planes-pago', component: ViewPlanPago, title: 'Consultar planes de pago' },
  { path: 'planes-pago/nuevo', component: ViewPlanPagoNuevo, title: 'Registrar plan de pago' },
  { path: 'pedidos', component: ViewPedidos, title: 'Gestión de pedidos' }
];