import { Component, inject } from '@angular/core';
import { GruposPrecioService } from '../../../Services/grupos-precio-service';
import { Router } from '@angular/router';
import { grupoPrecio } from '../../../Models/grupoPrecio';
import { DialogService } from '../../../Services/dialog-service';
import { CurrencyPipe } from '@angular/common';
@Component({
  selector: 'app-tabla-grupos-precio',
  imports: [CurrencyPipe],
  templateUrl: './tabla-grupos-precio.html',
  styleUrl: './tabla-grupos-precio.css',
})
export class TablaGruposPrecio {
  private readonly client = inject(GruposPrecioService);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  protected grupos: grupoPrecio[] = [];

  // 👇 agregar esto: la lista de tipos para el filtro
  protected readonly tiposMateriales = [
    'GRANITO', 'MARMOL', 'CUARZO', 'SINTERIZADO', 'CUARSITA'
  ];

  ngOnInit() {
    this.cargarGrupos();
  }

  cargarGrupos() {
    this.client.getAll().subscribe({
      next: data => this.grupos = data,
      error: err => console.error('Error cargando grupos:', err)
    });
  }

  buscarPorTipo(tipo: string) {
    if (!tipo) return this.cargarGrupos();
    this.client.getPorTipo(tipo).subscribe({
      next: data => this.grupos = data,
      error: () => this.grupos = []
    });
  }

  // 👇 agregar este método: el botón "+ Nuevo grupo" lo necesita
  nuevoGrupo() {
    this.router.navigateByUrl('/FormularioGrupoPrecio');
  }

  editarGrupo(id: number) {
    this.router.navigateByUrl(`/FormularioGrupoPrecio/${id}`);
  }

  async toggleEstado(grupo: grupoPrecio) {
    const accion = grupo.activo ? 'desactivar' : 'activar';
    if (!(await this.dialog.confirm(`¿Desea ${accion} este grupo?`))) return;

    const obs = grupo.activo
      ? this.client.desactivarGrupo(grupo.id)
      : this.client.activarGrupo(grupo.id);

    obs.subscribe({
      next: () => this.cargarGrupos(),
      error: err => {
        if (err.status === 403) {
          this.dialog.alert('No tenés permisos para esta acción.');
        } else {
          this.dialog.alert('Error: ' + err.message);
        }
      }
    });
  }

  async aplicarAumento(grupo: grupoPrecio) {
  const input = prompt(`¿Qué porcentaje de aumento aplicar a "${grupo.nombre}"? (ej: 5 para +5%, -3 para -3%)`);
  if (input === null) return;

  const porcentaje = parseFloat(input);
  if (isNaN(porcentaje)) {
    await this.dialog.alert('Porcentaje inválido');
    return;
  }

  if (!(await this.dialog.confirm(`¿Confirmás aplicar ${porcentaje}% a "${grupo.nombre}"? Esta acción no se puede deshacer.`))) return;

  this.client.aplicarAumento(grupo.id, porcentaje).subscribe({
    next: () => {
      this.dialog.alert('Aumento aplicado correctamente');
      this.cargarGrupos();
    },
    error: err => {
      if (err.status === 403) {
        this.dialog.alert('No tenés permisos para esta acción.');
      } else {
        this.dialog.alert('Error: ' + err.message);
      }
    }
  });
}
}
