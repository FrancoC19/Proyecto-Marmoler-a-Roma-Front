import { Component, inject, signal } from '@angular/core';
import { GriferiasService } from '../../../Services/griferias-service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from '../../../Services/dialog-service';
import { griferias } from '../../../Models/Griferias';
import { Ambiente, TipoGriferia } from '../../../Models/Catalogo';

@Component({
  selector: 'app-formulario-griferias',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-griferias.html',
  styleUrl: './formulario-griferias.css',
})
export class FormularioGriferias {
 private readonly client = inject(GriferiasService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  readonly griferia = signal<griferias | null>(null);
  readonly isEditing = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    marca: ['', [Validators.required]],
    modelo: ['', [Validators.required]],
    codigo: ['', [Validators.required]],
    costo: [0, [Validators.required, Validators.min(0)]],
    precio: [0, [Validators.required, Validators.min(1)]],
    ambiente: ['COCINA' as Ambiente, [Validators.required]],
    tipo: ['MONOCOMANDO' as TipoGriferia, [Validators.required]],
    cantidad: [0, [Validators.required, Validators.min(0)]],
  });

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.client.getById(+id).subscribe({
        next: (g) => {
          this.form.patchValue(g);
          this.griferia.set(g);
          this.isEditing.set(true);
        },
        error: () => this.dialog.alert("No se pudo cargar la grifería")
      });
    }
  }

  protected invalido(nombre: keyof typeof this.form.controls, error: string) {
    const c = this.form.controls[nombre];
    return c.hasError(error) && (c.touched || c.dirty);
  }

  async handleSubmit() {
    if (this.form.invalid) {
      await this.dialog.alert("El formulario es inválido");
      return;
    }

    if (await this.dialog.confirm("¿Desea confirmar los datos?")) {
      const g = this.form.getRawValue();

      if (this.isEditing()) {
        this.client.modificarGriferia(this.griferia()!.id!, g).subscribe({
          next: async () => {
            await this.dialog.alert("Grifería modificada correctamente");
            this.router.navigate(['/TablaGriferias']);
          },
          error: () => this.dialog.alert("Error al modificar la grifería")
        });
      } else {
        this.client.agregarGriferia(g).subscribe({
          next: async () => {
            await this.dialog.alert("Grifería agregada correctamente");
            this.form.reset();
          },
          error: () => this.dialog.alert("Error al agregar la grifería (¿el código ya existe?)")
        });
      }
    }
  }
}
