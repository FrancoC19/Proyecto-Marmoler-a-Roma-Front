import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { grupoPrecio } from '../Models/grupoPrecio';
import { environment } from '../Enviroment';

@Injectable({
  providedIn: 'root',
})
export class GruposPrecioService {
  private readonly http = inject(HttpClient);
 private apiUrl = `${environment.apiUrl}/GruposPrecio`;

  getPorTipo(tipo: string) {
    return this.http.get<grupoPrecio[]>(`${this.apiUrl}/Tipo/${tipo}`);
  }

  getAll() {
    return this.http.get<grupoPrecio[]>(`${this.apiUrl}/Todos`);
  }

  crearGrupo(grupo: { tipoMaterial: string; nombre: string; precioPorM2: number; moneda: string; precioCompartido: boolean }) {
  return this.http.post<grupoPrecio>(`${this.apiUrl}/Guardar`, grupo);
}

  actualizarPrecio(id: number, precioPorM2: number) {
    return this.http.put<grupoPrecio>(`${this.apiUrl}/ActualizarPrecio/${id}`, { precioPorM2 });
  }

  
modificarGrupo(id: number, nombre: string, precioPorM2: number, moneda: string, precioCompartido: boolean) {
  return this.http.put<grupoPrecio>(`${this.apiUrl}/Modificar/${id}`, { nombre, precioPorM2, moneda, precioCompartido });
}

  desactivarGrupo(id: number) {
    return this.http.put<grupoPrecio>(`${this.apiUrl}/Desactivar/${id}`, {});
  }

  activarGrupo(id: number) {
    return this.http.put<grupoPrecio>(`${this.apiUrl}/Activar/${id}`, {});
  }

  aplicarAumento(id: number, porcentaje: number) {
  return this.http.put(`${this.apiUrl}/AplicarAumento/${id}`, { porcentaje }, { responseType: 'text' });
}


}