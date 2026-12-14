import { Component, inject } from '@angular/core';
import { ItemsAdicionalesService } from '../../../Services/items-adicionales-service';
import { Router } from '@angular/router';
import { itemAdicional } from '../../../Models/itemAdicional ';
import { DialogService } from '../../../Services/dialog-service';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-tabla-items-adicionales',
  imports: [CurrencyPipe],
  templateUrl: './tabla-items-adicionales.html',
  styleUrl: './tabla-items-adicionales.css',
})
export class TablaItemsAdicionales {
private readonly client = inject(ItemsAdicionalesService);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  protected items: itemAdicional[] = [];

  ngOnInit() {
    this.cargarItems();
  }

  cargarItems() {
    this.client.getAll().subscribe({
      next: data => this.items = data,
      error: err => console.error('Error cargando ítems:', err)
    });
  }

  nuevoItem() {
    this.router.navigateByUrl('/FormularioItemAdicional');
  }

  editarItem(id: number) {
    this.router.navigateByUrl(`/FormularioItemAdicional/${id}`);
  }

  async toggleEstado(item: itemAdicional) {
    const accion = item.activo ? 'desactivar' : 'activar';
    if (!(await this.dialog.confirm(`¿Desea ${accion} este ítem?`))) return;

    const obs = item.activo
      ? this.client.desactivarItem(item.id!)
      : this.client.activarItem(item.id!);

    obs.subscribe({
      next: () => this.cargarItems(),
      error: err => {
        if (err.status === 403) {
          this.dialog.alert('No tenés permisos para esta acción.');
        } else {
          this.dialog.alert('Error: ' + err.message);
        }
      }
    });
  }

  etiquetaTipo(tipo: string): string {
    switch (tipo) {
      case 'FIJO': return 'Fijo';
      case 'POR_METRO_LINEAL': return 'Por metro lineal';
      case 'POR_METRO_CUADRADO': return 'Por metro cuadrado';
      case 'POR_CANTIDAD': return 'Por cantidad';
      default: return tipo;
    }
  }
}
