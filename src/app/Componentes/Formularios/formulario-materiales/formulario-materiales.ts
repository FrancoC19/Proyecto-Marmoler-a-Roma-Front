import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MaterialesService } from '../../../Services/MaterialesService';
import { GruposPrecioService } from '../../../Services/grupos-precio-service';
import { material } from '../../../Models/Materiales';
import { grupoPrecio } from '../../../Models/grupoPrecio';
import { DialogService } from '../../../Services/dialog-service';

@Component({
  selector: 'app-formulario-materiales',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-materiales.html',
  styleUrl: './formulario-materiales.css',
})
export class FormularioMateriales {
  private readonly formbuilder = inject(FormBuilder);
  private readonly client = inject(MaterialesService);
  private readonly gruposClient = inject(GruposPrecioService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  readonly isEditing = signal(false);
  readonly currentId = signal<number | null>(null);
  readonly gruposDisponibles = signal<grupoPrecio[]>([]);
  readonly grupoSeleccionado = signal<grupoPrecio | null>(null);

  protected readonly tiposMateriales = [
    'GRANITO','MARMOL','CUARZO','SINTERIZADO','CUARSITA'
  ];

  protected readonly form = this.formbuilder.nonNullable.group({
    nombreMaterial: ['', [Validators.minLength(2), Validators.required]],
    tipoMaterial: ['', Validators.required],
    grupoPrecioId: [null as number | null, Validators.required],
    precioPorM2Individual: [0]
  });

  constructor() {
    // Cada vez que cambia el tipo, recargamos los grupos disponibles
    this.form.controls.tipoMaterial.valueChanges.subscribe(tipo => {
      this.grupoSeleccionado.set(null);
      this.form.patchValue({ grupoPrecioId: null });

      if (!tipo) {
        this.gruposDisponibles.set([]);
        return;
      }
      this.gruposClient.getPorTipo(tipo).subscribe({
        next: grupos => this.gruposDisponibles.set(grupos),
        error: () => this.gruposDisponibles.set([])
      });
    });

    // Cada vez que cambia el grupo elegido, actualizamos si hace falta precio individual
    this.form.controls.grupoPrecioId.valueChanges.subscribe(grupoId => {
      const grupo = this.gruposDisponibles().find(g => g.id === Number(grupoId)) ?? null;
      this.grupoSeleccionado.set(grupo);

      const precioControl = this.form.controls.precioPorM2Individual;
      if (grupo && !grupo.precioCompartido) {
        precioControl.setValidators([Validators.required, Validators.min(0.1)]);
      } else {
        precioControl.clearValidators();
        precioControl.setValue(0);
      }
      precioControl.updateValueAndValidity();
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = +idParam;
      this.currentId.set(id);
      this.isEditing.set(true);

      this.client.getById(id).subscribe({
        next: (m: material) => {
          this.gruposClient.getPorTipo(m.tipoMaterial).subscribe({
            next: grupos => {
              this.gruposDisponibles.set(grupos);
              this.form.patchValue({
                nombreMaterial: m.nombreMaterial,
                tipoMaterial: m.tipoMaterial,
                grupoPrecioId: m.grupoPrecio?.id ?? null,
                precioPorM2Individual: m.precioPorM2Individual ?? 0
              });
            }
          });
        },
        error: err => this.dialog.alert('No se pudo cargar el material: ' + err)
      });
    }
  }

  getnombre() { return this.form.controls.nombreMaterial; }
  gettipo() { return this.form.controls.tipoMaterial; }
  getgrupo() { return this.form.controls.grupoPrecioId; }
  getprecioIndividual() { return this.form.controls.precioPorM2Individual; }
  getdirty() { return this.form.dirty; }
  gettouched() { return this.form.touched; }

  async handleSubmit() {
    if (this.form.invalid) {
      await this.dialog.alert('Formulario inválido');
      return;
    }
    if (!(await this.dialog.confirm('¿Desea confirmar los datos?'))) return;

    const raw = this.form.getRawValue();
    const material: material = {
      nombreMaterial: raw.nombreMaterial,
      tipoMaterial: raw.tipoMaterial,
      grupoPrecioId: raw.grupoPrecioId!,
      precioPorM2Individual: this.grupoSeleccionado()?.precioCompartido === false
        ? raw.precioPorM2Individual
        : undefined
    };

    if (this.isEditing()) {
      this.client.modificarMaterial(material, this.currentId()!).subscribe({
        next: async () => {
          await this.dialog.alert('Material modificado correctamente');
          this.router.navigateByUrl('/TablaMateriales');
        },
        error: err => this.dialog.alert('Error al modificar: ' + err)
      });
    } else {
      this.client.agregarMaterial(material).subscribe({
        next: async () => {
          await this.dialog.alert('Material creado correctamente');
          this.form.reset();
          this.router.navigateByUrl('/TablaMateriales');
        },
        error: err => this.dialog.alert('Error al guardar: ' + err)
      });
    }
  }
}