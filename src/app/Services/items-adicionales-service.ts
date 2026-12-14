import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { itemAdicional } from '../Models/itemAdicional ';
import { environment } from '../Enviroment';

@Injectable({
  providedIn: 'root',
})
export class ItemsAdicionalesService {
  private readonly http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/ItemsAdicionales`;

  getAll() {
    return this.http.get<itemAdicional[]>(`${this.apiUrl}/Todos`);
  }

  getActivos() {
    return this.http.get<itemAdicional[]>(`${this.apiUrl}/Activos`);
  }

  crearItem(item: { nombre: string; tipoCalculo: string; precio: number; moneda: string }) {
    return this.http.post<itemAdicional>(`${this.apiUrl}/Guardar`, item);
  }

  modificarItem(id: number, nombre: string, tipoCalculo: string, precio: number, moneda: string) {
    return this.http.put<itemAdicional>(`${this.apiUrl}/Modificar/${id}`, { nombre, tipoCalculo, precio, moneda });
  }

  desactivarItem(id: number) {
    return this.http.put<itemAdicional>(`${this.apiUrl}/Desactivar/${id}`, {});
  }

  activarItem(id: number) {
    return this.http.put<itemAdicional>(`${this.apiUrl}/Activar/${id}`, {});
  }
}
