import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GruposPrecioService } from '../../../Services/grupos-precio-service';
import { DialogService } from '../../../Services/dialog-service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-formulario-grupo-precio',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-grupo-precio.html',
  styleUrl: './formulario-grupo-precio.css',
})
export class FormularioGrupoPrecio {
  private readonly formbuilder = inject(FormBuilder);
  private readonly client = inject(GruposPrecioService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  readonly isEditing = signal(false);
  readonly currentId = signal<number | null>(null);

  protected readonly tiposMateriales = [
    'GRANITO', 'MARMOL', 'CUARZO', 'SINTERIZADO', 'CUARSITA'
  ];

  protected readonly monedas = ['ARS', 'USD'];

  protected readonly form = this.formbuilder.nonNullable.group({
  tipoMaterial: ['', Validators.required],
  nombre: ['', [Validators.required, Validators.minLength(2)]],
  precioCompartido: [true, Validators.required],
  precioPorM2: [0],
  moneda: ['ARS', Validators.required]
});
  constructor() {
    this.form.controls.precioCompartido.valueChanges.subscribe(compartido => {
      if (!compartido) {
        this.form.controls.precioPorM2.setValue(0);
      }
    });

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = +idParam;
      this.currentId.set(id);
      this.isEditing.set(true);

      this.client.getAll().subscribe({
        next: grupos => {
          const grupo = grupos.find(g => g.id === id);
          if (grupo) {
          this.form.patchValue({
            tipoMaterial: grupo.tipoMaterial,
            nombre: grupo.nombre,
            precioCompartido: grupo.precioCompartido,
            precioPorM2: grupo.precioPorM2,
            moneda: grupo.moneda
});
            // El tipo no se puede cambiar una vez creado, para no romper materiales ya asignados
            this.form.controls.tipoMaterial.disable();
          } else {
            this.dialog.alert('Grupo no encontrado');
            this.router.navigateByUrl('/TablaGruposPrecio');
          }
        },
        error: err => this.dialog.alert('No se pudo cargar el grupo: ' + err)
      });
    }
  }

  gettipo() { return this.form.controls.tipoMaterial; }
  getnombre() { return this.form.controls.nombre; }
  getprecio() { return this.form.controls.precioPorM2; }
  getdirty() { return this.form.dirty; }
  gettouched() { return this.form.touched; }
  getmoneda() { return this.form.controls.moneda; }
  getcompartido() { return this.form.controls.precioCompartido; }

 async handleSubmit() {
  if (this.form.invalid) {
    await this.dialog.alert('Formulario inválido');
    return;
  }
  if (!(await this.dialog.confirm('¿Desea confirmar los datos?'))) return;

  if (this.isEditing()) {
  const { nombre, precioPorM2, moneda, precioCompartido } = this.form.getRawValue();
  this.client.modificarGrupo(this.currentId()!, nombre, precioPorM2, moneda, precioCompartido).subscribe({
    next: async () => {
      await this.dialog.alert('Grupo modificado correctamente');
      this.router.navigateByUrl('/TablaGruposPrecio');
    },
    error: err => this.manejarError(err, 'modificar')
  });
} else {
    const { tipoMaterial, nombre, precioPorM2, moneda, precioCompartido } = this.form.getRawValue();
  this.client.crearGrupo({ tipoMaterial, nombre, precioPorM2, moneda, precioCompartido }).subscribe({
      next: async () => {
        await this.dialog.alert('Grupo creado correctamente');
        this.form.reset({ moneda: 'ARS' });
        this.router.navigateByUrl('/TablaGruposPrecio');
      },
      error: err => this.manejarError(err, 'crear')
    });
  }
}

  private manejarError(err: any, accion: string) {
    if (err.status === 403) {
      this.dialog.alert('No tenés permisos para ' + accion + ' grupos de precio. Contactá a un administrador.');
    } else {
      this.dialog.alert('Error al ' + accion + ': ' + err.message);
    }
  }
}
