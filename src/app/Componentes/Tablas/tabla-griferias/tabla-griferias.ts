import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { GriferiasService } from '../../../Services/griferias-service';
import { griferias } from '../../../Models/Griferias';
import { AuthService } from '../../../Services/auth-service';
import { DialogService } from '../../../Services/dialog-service';
import { AMBIENTE_LABEL, TIPO_GRIFERIA_LABEL } from '../../../Models/Catalogo';
import { CurrencyPipe } from '@angular/common';
@Component({
  selector: 'app-tabla-griferias',
  imports: [CurrencyPipe],
  templateUrl: './tabla-griferias.html',
  styleUrl: './tabla-griferias.css',
})
export class TablaGriferias {
private readonly client = inject(GriferiasService);
  private readonly router = inject(Router);
  public auth = inject(AuthService);
  private readonly dialog = inject(DialogService);

  protected griferiasList: griferias[] = [];
  protected readonly ambienteLabel = AMBIENTE_LABEL;
  protected readonly tipoLabel = TIPO_GRIFERIA_LABEL;

  filtroTexto = '';
  filtroAmbiente = '';
  filtroTipo = '';

  ngOnInit() {
    this.cargarGriferias();
  }

  cargarGriferias() {
    this.client.getAll().subscribe({
      next: data => this.griferiasList = data,
      error: err => console.error("Error cargando griferías:", err)
    });
  }

  get griferiasFiltradas(): griferias[] {
    const t = this.filtroTexto.trim().toLowerCase();
    return this.griferiasList.filter(g =>
      (!t || g.marca.toLowerCase().includes(t)
          || g.modelo.toLowerCase().includes(t)
          || g.codigo.toLowerCase().includes(t)) &&
      (!this.filtroAmbiente || g.ambiente === this.filtroAmbiente) &&
      (!this.filtroTipo || g.tipo === this.filtroTipo)
    );
  }

  editarGriferia(id: number) {
    this.router.navigateByUrl(`/FormularioGriferias/${id}`);
  }

  async eliminarGriferia(id: number) {
    if (await this.dialog.confirm("¿Desea eliminar esta grifería?")) {
      this.client.eliminarGriferia(id).subscribe({
        next: () => this.cargarGriferias(),
        error: err => console.error(err)
      });
    }
  }
}
