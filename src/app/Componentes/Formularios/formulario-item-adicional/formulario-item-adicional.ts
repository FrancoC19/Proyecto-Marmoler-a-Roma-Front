import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ItemsAdicionalesService } from '../../../Services/items-adicionales-service';
import { DialogService } from '../../../Services/dialog-service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-formulario-item-adicional',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-item-adicional.html',
  styleUrl: './formulario-item-adicional.css',
})
export class FormularioItemAdicional {
 private readonly formbuilder = inject(FormBuilder);
  private readonly client = inject(ItemsAdicionalesService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  readonly isEditing = signal(false);
  readonly currentId = signal<number | null>(null);

  protected readonly tiposCalculo = [
    { value: 'FIJO', label: 'Precio fijo' },
    { value: 'POR_METRO_LINEAL', label: 'Por metro lineal' },
    { value: 'POR_METRO_CUADRADO', label: 'Por metro cuadrado' },
    { value: 'POR_CANTIDAD', label: 'Por cantidad (unidad)' },
  ];

  protected readonly monedas = ['ARS', 'USD'];

  protected readonly form = this.formbuilder.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    tipoCalculo: ['', Validators.required],
    precio: [0, [Validators.required, Validators.min(0.01)]],
    moneda: ['ARS', Validators.required]
  });

  constructor() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = +idParam;
      this.currentId.set(id);
      this.isEditing.set(true);

      this.client.getAll().subscribe({
        next: items => {
          const item = items.find(i => i.id === id);
          if (item) {
            this.form.patchValue({
              nombre: item.nombre,
              tipoCalculo: item.tipoCalculo,
              precio: item.precio,
              moneda: item.moneda
            });
          } else {
            this.dialog.alert('Ítem no encontrado');
            this.router.navigateByUrl('/TablaItemsAdicionales');
          }
        },
        error: err => this.dialog.alert('No se pudo cargar el ítem: ' + err)
      });
    }
  }

  getnombre() { return this.form.controls.nombre; }
  gettipo() { return this.form.controls.tipoCalculo; }
  getprecio() { return this.form.controls.precio; }
  getmoneda() { return this.form.controls.moneda; }
  getdirty() { return this.form.dirty; }
  gettouched() { return this.form.touched; }

  async handleSubmit() {
    if (this.form.invalid) {
      await this.dialog.alert('Formulario inválido');
      return;
    }
    if (!(await this.dialog.confirm('¿Desea confirmar los datos?'))) return;

    const { nombre, tipoCalculo, precio, moneda } = this.form.getRawValue();

    if (this.isEditing()) {
      this.client.modificarItem(this.currentId()!, nombre, tipoCalculo, precio, moneda).subscribe({
        next: async () => {
          await this.dialog.alert('Ítem modificado correctamente');
          this.router.navigateByUrl('/TablaItemsAdicionales');
        },
        error: err => this.manejarError(err, 'modificar')
      });
    } else {
      this.client.crearItem({ nombre, tipoCalculo, precio, moneda }).subscribe({
        next: async () => {
          await this.dialog.alert('Ítem creado correctamente');
          this.form.reset({ moneda: 'ARS' });
          this.router.navigateByUrl('/TablaItemsAdicionales');
        },
        error: err => this.manejarError(err, 'crear')
      });
    }
  }

  private manejarError(err: any, accion: string) {
    if (err.status === 403) {
      this.dialog.alert('No tenés permisos para ' + accion + ' ítems adicionales.');
    } else {
      this.dialog.alert('Error al ' + accion + ': ' + err.message);
    }
  }
}
