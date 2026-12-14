import { Routes } from '@angular/router';
import { TablaPedidos } from './Componentes/Tablas/tabla-pedidos/tabla-pedidos';
import { FormularioPedidos } from './Componentes/Formularios/formulario-pedidos/formulario-pedidos';
import { TablaPiletas } from './Componentes/Tablas/tabla-piletas/tabla-piletas';
import { TablaMateriales } from './Componentes/Tablas/tabla-materiales/tabla-materiales';
import { FormularioPiletas } from './Componentes/Formularios/formulario-piletas/formulario-piletas';
import { FormularioEmpleados } from './Componentes/Formularios/formulario-empleados/formulario-empleados';
import { FormularioMateriales } from './Componentes/Formularios/formulario-materiales/formulario-materiales';
import { FormularioClientes } from './Componentes/Formularios/formulario-clientes/formulario-clientes';
import { Login } from './Componentes/login/login';
import { TablaClientes } from './Componentes/Tablas/tabla-clientes/tabla-clientes';
import { FormularioUsuario } from './Componentes/Formularios/formulario-usuario/formulario-usuario';
import { TablaUsuarios } from './Componentes/Tablas/tabla-usuarios/tabla-usuarios';
import { DetailPedidos } from './Componentes/Details/detail-pedidos/detail-pedidos';
import { TablaPedidosEntregados } from './Componentes/Tablas/tabla-pedidos-entregados/tabla-pedidos-entregados';
import { TablaPedidosAdmin } from './Componentes/Tablas/tabla-pedidos-admin/tabla-pedidos-admin';
import { AgregarImagen } from './Componentes/agregar-imagen/agregar-imagen';
import { DetailPedidosFinalizados } from './Componentes/Details/detail-pedidos/detail-pedidos-finalizados/detail-pedidos-finalizados';
import { Dashboard } from './Componentes/dashboard/dashboard';
import { TablaGruposPrecio } from './Componentes/Tablas/tabla-grupos-precio/tabla-grupos-precio';
import { FormularioGrupoPrecio } from './Componentes/Formularios/formulario-grupo-precio/formulario-grupo-precio';
import { TablaItemsAdicionales } from './Componentes/Tablas/tabla-items-adicionales/tabla-items-adicionales';
import { FormularioItemAdicional } from './Componentes/Formularios/formulario-item-adicional/formulario-item-adicional';
import { Calculadora } from './Componentes/calculadora/calculadora';
import { TablaGriferias } from './Componentes/Tablas/tabla-griferias/tabla-griferias';
import { FormularioGriferias } from './Componentes/Formularios/formulario-griferias/formulario-griferias';
import { Presupuesto } from './Componentes/presupuesto/presupuesto';

export const routes: Routes = [
    { path:'', redirectTo:'login', pathMatch:'full'},
    {path:'login', component:Login, title:"login"},
    {path:'TablaPedidos',component:TablaPedidos},
    {path:'TablaPedidosEntregados',component:TablaPedidosEntregados},
    {path:'TablaPedidosAdmin', component:TablaPedidosAdmin},
    {path:'AgregarImagen/:id', component:AgregarImagen},
    {path:'FormularioPedidos',component:FormularioPedidos},
    {path:'TablaPiletas',component:TablaPiletas},
    {path:'TablaMateriales', component:TablaMateriales},
    {path:'FormularioPiletas',component:FormularioPiletas},
    {path:'FormularioEmpleados',component:FormularioEmpleados},
    {path:'FormularioMateriales',component:FormularioMateriales},
    {path:'FormularioClientes',component:FormularioClientes},
    {path:'FormularioMateriales/:id', component:FormularioMateriales},
    {path:'FormularioPiletas/:id', component:FormularioPiletas},
    {path:'FormularioClientes/:dni',component:FormularioClientes},
    {path:'TablaClientes',component:TablaClientes},
    { path: 'FormularioUsuarios', component: FormularioUsuario },
    { path: 'FormularioUsuarios/:id', component: FormularioUsuario }, 
    { path: 'TablaUsuarios', component: TablaUsuarios} ,
    {path:'DetallesPedidos/:id', component:DetailPedidos},
    {path:'DetallesEntregados/:id', component:DetailPedidosFinalizados},
    {path:'FormularioPedidos/:id',component:FormularioPedidos},
    {path:'dashboard', component:Dashboard},
    { path: 'TablaGruposPrecio', component: TablaGruposPrecio },
    { path: 'FormularioGrupoPrecio', component: FormularioGrupoPrecio },
    { path: 'FormularioGrupoPrecio/:id', component: FormularioGrupoPrecio },
    { path: 'TablaItemsAdicionales', component: TablaItemsAdicionales },
    { path: 'FormularioItemAdicional', component: FormularioItemAdicional },
    { path: 'FormularioItemAdicional/:id', component: FormularioItemAdicional },
    {path:'Calculadora', component:Calculadora}, { path: 'TablaGriferias', component: TablaGriferias },
    { path: 'FormularioGriferias', component: FormularioGriferias },
    { path: 'FormularioGriferias/:id', component: FormularioGriferias },
    { path: 'Presupuesto', component: Presupuesto },
    { path: '**', redirectTo: 'login' }

];
