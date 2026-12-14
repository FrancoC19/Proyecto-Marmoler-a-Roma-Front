import { Component, effect, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PiletasService } from '../../../Services/PiletasService';
import { piletas } from '../../../Models/Piletas';
import { Ambiente, Instalacion } from '../../../Models/Catalogo';
import { ActivatedRoute, Router } from '@angular/router';
import { DialogService } from '../../../Services/dialog-service';

@Component({
  selector: 'app-formulario-piletas',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-piletas.html',
  styleUrl: './formulario-piletas.css',
})
export class FormularioPiletas {
  private readonly client = inject(PiletasService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(DialogService);

  readonly piletas = signal<piletas | null>(null);
  readonly isEditing = signal(false);
  readonly edited = output<piletas>();

  protected readonly form = this.fb.nonNullable.group({
    marca: ['', [Validators.required]],
    modelo: ['', [Validators.required]],
    largo: [0, [Validators.required, Validators.min(10), Validators.max(100)]],
    ancho: [0, [Validators.required, Validators.min(5), Validators.max(100)]],
    profundidad: [0, [Validators.required, Validators.min(3), Validators.max(90)]],
    valor: [0, [Validators.required, Validators.min(1)]],
    costo: [0, [Validators.min(0)]],
    cantidad: [0, [Validators.required, Validators.min(0)]],
    ambiente: ['BANIO' as Ambiente, [Validators.required]],
    instalacion: this.fb.nonNullable.control<Instalacion | null>('APOYO', [Validators.required]),
  });

  constructor() {
    // La instalación solo aplica a piletas de baño
    this.form.controls.ambiente.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(a => this.ajustarInstalacion(a));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.client.getById(+id).subscribe({
        next: (p) => {
          this.cargar(p);
          this.piletas.set(p);
          this.isEditing.set(true);
        },
        error: () => this.dialog.alert("No se pudo cargar la pileta")
      });
    }

    effect(() => {
      if (this.isEditing() && this.piletas()) {
        this.cargar(this.piletas()!);
      }
    });
  }

  private ajustarInstalacion(a: Ambiente) {
    const inst = this.form.controls.instalacion;
    if (a === 'BANIO') {
      inst.setValidators(Validators.required);
      if (inst.value === null) inst.setValue('APOYO');
    } else {
      inst.clearValidators();
      inst.setValue(null);
    }
    inst.updateValueAndValidity();
  }

  private cargar(p: piletas) {
    this.form.patchValue({
      ...p,
      costo: p.costo ?? 0,
      instalacion: p.instalacion ?? null,
    });
  }

  // Métodos de validación
  getmarca() { return this.form.controls.marca; }
  getmodelo() { return this.form.controls.modelo; }
  getlargo() { return this.form.controls.largo; }
  getancho() { return this.form.controls.ancho; }
  getprofundidad() { return this.form.controls.profundidad; }
  getvalor() { return this.form.controls.valor; }
  getcosto() { return this.form.controls.costo; }
  getcantidad() { return this.form.controls.cantidad; }
  getdirty() { return this.form.dirty; }
  gettouched() { return this.form.touched; }

  async handleSubmit() {
    if (this.form.invalid) {
      await this.dialog.alert("El formulario es inválido");
      return;
    }

    if (await this.dialog.confirm("¿Desea confirmar los datos?")) {
      const pileta = this.form.getRawValue();

      if (this.isEditing()) {
        this.client.modificarPileta(this.piletas()?.id!, pileta).subscribe({
          next: async (p) => {
            await this.dialog.alert("Pileta modificada correctamente");
            this.edited.emit(p);
            this.router.navigate(['/TablaPiletas']);
          },
          error: () => this.dialog.alert("Error al modificar la pileta")
        });
      } else {
        this.client.agregarPiletas(pileta).subscribe({
          next: async (p) => {
            await this.dialog.alert("Pileta agregada correctamente");
            this.form.reset();
            this.edited.emit(p);
          },
          error: () => this.dialog.alert("Error al agregar la pileta")
        });
      }
    }
  }
}