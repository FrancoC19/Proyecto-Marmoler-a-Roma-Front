import { Component, inject } from '@angular/core';
import { PiletasService } from '../../../Services/PiletasService';
import { piletas } from '../../../Models/Piletas';
import { Router } from '@angular/router';
import { AuthService } from '../../../Services/auth-service';
import { DialogService } from '../../../Services/dialog-service';
import { AMBIENTE_LABEL, INSTALACION_LABEL } from '../../../Models/Catalogo';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-tabla-piletas',
  imports: [CurrencyPipe],
  templateUrl: './tabla-piletas.html',
  styleUrl: './tabla-piletas.css',
})
export class TablaPiletas {
  private readonly client = inject(PiletasService);
  private readonly router = inject(Router);
  public auth = inject(AuthService);
  private readonly dialog = inject(DialogService);

  protected piletasList: piletas[] = [];
  protected readonly ambienteLabel = AMBIENTE_LABEL;
  protected readonly instalacionLabel = INSTALACION_LABEL;

  

  

  // filtros
  filtroMarca = '';
  filtroModelo = '';
  filtroAmbiente = '';
  filtroInstalacion = '';

  ngOnInit() {
    this.cargarPiletas();
  }
  get piletasFiltradas(): piletas[] {
    return this.piletasList.filter(p =>
      (!this.filtroAmbiente || p.ambiente === this.filtroAmbiente) &&
      (!this.filtroInstalacion || p.instalacion === this.filtroInstalacion)
    );
  }

  cargarPiletas() {
    this.client.getAll().subscribe({
      next: data => this.piletasList = data,
      error: err => console.error("Error cargando piletas:", err)
    });
  }

  buscarPorMarca(marca: string) {
    this.client.getByMarca(marca).subscribe({
      next: data => this.piletasList = data,
      error: () => this.dialog.alert("No se encontraron piletas con esa marca")
    });
  }

  buscarPorModelo(modelo: string) {
    this.client.getByModelo(modelo).subscribe({
      next: data => this.piletasList = data,
      error: () => this.dialog.alert("No se encontró la pileta con ese modelo")
    });
  }

  editarPileta(id: number) {
    // Navega al formulario con el id
    this.router.navigateByUrl(`/FormularioPiletas/${id}`);
  }

  async eliminarPileta(id: number) {
    if(await this.dialog.confirm("¿Desea eliminar esta pileta?")){
      this.client.eliminarPileta(id).subscribe({
        next: () => this.cargarPiletas(),
        error: err => console.error(err)
      });
    }
  }
}

