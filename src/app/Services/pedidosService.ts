import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { pedidos} from '../Models/Pedidos';
import { retry } from 'rxjs';
import { estadoPedido } from '../Models/estado';
import { cliente } from '../Models/Cliente';
import { pediDTO } from '../Models/PedidosDTO';
import { PedidoFull } from '../Models/PedidoFull';
import { cotizacionDTO, cotizacionResultado } from '../Models/Cotizacion';
import { environment } from '../Enviroment';

@Injectable({
  providedIn: 'root',
})
export class PedidosService {
  private readonly http=inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/Pedidos`;
  
  agregarPedido(pedido:pediDTO){
    return this.http.post(`${this.apiUrl}/Guardar`,pedido,{responseType:'text'})
  }

  getAll(){
    return this.http.get<pedidos[]>(`${this.apiUrl}/Todos`);
  }

  getByEstado(estado:String){
    return this.http.get<pedidos[]>(`${this.apiUrl}/Estado/${estado}`);
  }

  getById(id:number){
    return this.http.get<PedidoFull>(`${this.apiUrl}/ObtenerPedido/${id}`);
  }

  obtenerPorRangoDeFecha(fechaInicio:Date,fechaFin:Date){
    const inicio= fechaInicio.toISOString().split('T')[0];
    const fin= fechaFin.toISOString().split('T')[0];

    const params = new HttpParams().set('inicio',inicio).set('fin',fin);

    return this.http.get<pedidos[]>(`${this.apiUrl}/Fecha`,{params})
  }

  getPedidosProximos(dias: number){
    return this.http.get<pedidos[]>(`${this.apiUrl}/Proximos?dias=${dias}`);
  }

  modificarPedido(id:number , pedido:pediDTO){
    return this.http.put(`${this.apiUrl}/ActualizarDatos/${id}`,pedido,{responseType:'text'});
  }

  eliminarPedido(id:number){
    return this.http.delete(`${this.apiUrl}/Eliminar/${id}`,{responseType:'text'});
  }

  getByMaterial(id:number){
    return this.http.get<pedidos[]>(`${this.apiUrl}/Material/${id}`);
  }

  getByEmpleado(dni:number){
    return this.http.get<pedidos[]>(`${this.apiUrl}/Empleado/${dni}`);
  }

  getByCliente(dni:number){
    return this.http.get<pedidos[]>(`${this.apiUrl}/Cliente/${dni}`);
  }

  getByClienteEmpleado(dniEmpleado:number,dniCliente:number){
    return this.http.get<pedidos[]>(`${this.apiUrl}/ClienteEmpleado`,{
      params:{
        dniCliente:dniCliente.toString(),
        dniEmpleado:dniEmpleado.toString()
      }
    })
  }

  finalizarProceso(id:number, empleadoDni:number) {
  return this.http.put(`${this.apiUrl}/FinalizarProceso/${id}`, { empleadoDni });
  }

  entregarPedido(id:number) {
  return this.http.put(`${this.apiUrl}/EntregarPedido/${id}`, {});
  }

  getPendientesATerminar() {
    return this.http.get<pedidos[]>(`${this.apiUrl}/PendientesAterminar`);
  }

  getEnProceso() {
    return this.http.get<pedidos[]>(`${this.apiUrl}/EnProceso`);
  }

  getPedidosTerminados(){
  return this.http.get<pedidos[]>(`${this.apiUrl}/PedidosTerminados`);
  }

  cotizar(dto: cotizacionDTO){
    return this.http.post<cotizacionResultado>(`${this.apiUrl}/Cotizar`, dto);
  }
}
