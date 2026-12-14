import { Component, inject } from '@angular/core';
import { MaterialesService } from '../../../Services/MaterialesService';
import { material } from '../../../Models/Materiales';
import { Router } from '@angular/router';
import { AuthService } from '../../../Services/auth-service';
import { DialogService } from '../../../Services/dialog-service';

@Component({
  selector: 'app-tabla-materiales',
  imports: [],
  templateUrl: './tabla-materiales.html',
  styleUrl: './tabla-materiales.css',
})
export class TablaMateriales {
  private readonly client = inject(MaterialesService);
  private readonly router = inject(Router);
  protected auth=inject(AuthService);
  private readonly dialog = inject(DialogService);

  protected materiales: material[] = [];
  protected mensajeError: string | null = null;

  // filtros
  filtroNombre = '';
  filtroTipo = '';
  filtroPrecio: number | null = null;

  ngOnInit() {
    this.cargarMateriales();
  }

  cargarMateriales() {
    this.mensajeError = null;
    this.client.getAll().subscribe({
      next: data => this.materiales = data,
      error: err => console.error('Error cargando materiales:', err)
    });
  }

  buscarPorNombre(nombre: string) {
    if (!nombre) return this.cargarMateriales();

    this.mensajeError = null;
    this.client.getMaterialByNombre(nombre).subscribe({
      next: data => this.materiales = [data],
      error: () => {
        this.mensajeError = "Material no encontrado";
        this.materiales = [];
      }
    });
  }

  buscarPorTipo(tipo: string) {
    if (!tipo) return this.cargarMateriales();

    this.mensajeError = null;
    this.client.getTipoMaterial(tipo).subscribe({
      next: data => this.materiales = data,
      error: () => {
        this.mensajeError = "No hay materiales de ese tipo";
        this.materiales = [];
      }
    });
  }

  buscarPorPrecio(precio: number) {
    if (precio == null) return this.cargarMateriales();

    this.mensajeError = null;
    this.client.getPrecioMaterial(precio).subscribe({
      next: data => this.materiales = data,
      error: () => {
        this.mensajeError = "No hay materiales con ese precio";
        this.materiales = [];
      }
    });
  }

  // Navegar al formulario para editar
  editarMaterial(id: number) {
    this.router.navigateByUrl(`/FormularioMateriales/${id}`);
  }

  // Eliminar por nombre (podés cambiar a id si querés más seguro)
  async eliminarMaterial(nombre: string) {
    if (!(await this.dialog.confirm("¿Desea eliminar este material?"))) return;

    this.client.deleteByNombre(nombre).subscribe({
      next: () => this.cargarMateriales(),
      error: err => console.error('Error eliminando material:', err)
    });
  }
}
