import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { griferias } from '../Models/Griferias';
import { environment } from '../Enviroment';
@Injectable({
  providedIn: 'root',
})
export class GriferiasService {
  private readonly http = inject(HttpClient);
  private apiURL = `${environment.apiUrl}/Griferias`;

  agregarGriferia(g: griferias) {
    return this.http.post<{ mensaje: string }>(`${this.apiURL}/Guardar`, g);
  }

  getAll() {
    return this.http.get<griferias[]>(`${this.apiURL}/Todas`);
  }

  getById(id: number) {
    return this.http.get<griferias>(`${this.apiURL}/BuscarId/${id}`);
  }

  modificarGriferia(id: number, g: griferias) {
    return this.http.put<griferias>(`${this.apiURL}/Modificar/${id}`, g);
  }

  actualizarStock(id: number, cantidad: number) {
    return this.http.put(`${this.apiURL}/ModificarStock/${id}/${cantidad}`, {}, { responseType: 'text' });
  }

  eliminarGriferia(id: number) {
    return this.http.delete(`${this.apiURL}/Eliminar/${id}`, { responseType: 'text' });
  }
}
