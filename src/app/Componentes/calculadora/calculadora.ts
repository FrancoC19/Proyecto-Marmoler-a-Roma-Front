import { Component, inject, OnInit, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { MaterialesService } from '../../Services/MaterialesService';
import { PiletasService } from '../../Services/PiletasService';
import { ItemsAdicionalesService } from '../../Services/items-adicionales-service';
import { PedidosService } from '../../Services/pedidosService';
import { material } from '../../Models/Materiales';
import { piletas } from '../../Models/Piletas';
import { itemAdicional } from '../../Models/itemAdicional ';
import { cotizacionDTO, cotizacionResultado, itemAdicionalCotizacionDTO, Moneda } from '../../Models/Cotizacion';

type ModoItem = 'catalogo' | 'manual';

@Component({
  selector: 'app-calculadora',
  imports: [ReactiveFormsModule, DecimalPipe],
  templateUrl: './calculadora.html',
  styleUrl: './calculadora.css',
})
export class Calculadora implements OnInit {
  private readonly materialesService = inject(MaterialesService);
  private readonly piletasService = inject(PiletasService);
  private readonly itemsAdicionalesService = inject(ItemsAdicionalesService);
  private readonly pedidosService = inject(PedidosService);
  private readonly fb = inject(FormBuilder);

  materiales: material[] = [];
  piletas: piletas[] = [];
  itemsCatalogo: itemAdicional[] = [];

  resultado = signal<cotizacionResultado | null>(null);
  calculando = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    material: [null as number | null, Validators.required],
    pileta: [null as number | null],
    metrosCuadrados: [0, [Validators.required, Validators.min(0)]],
    items: this.fb.array<FormGroup>([]),
  });

  get items(): FormArray<FormGroup> {
    return this.form.get('items') as FormArray<FormGroup>;
  }

  ngOnInit() {
    this.materialesService.getAll().subscribe({
      next: data => this.materiales = data,
      error: () => console.error('Error cargando materiales'),
    });

    this.piletasService.getAll().subscribe({
      next: data => this.piletas = data,
      error: () => console.error('Error cargando piletas'),
    });

    this.itemsAdicionalesService.getActivos().subscribe({
      next: data => this.itemsCatalogo = data,
      error: () => console.error('Error cargando ítems adicionales'),
    });
  }

  private nuevoItem(): FormGroup {
    return this.fb.group({
      modo: ['catalogo' as ModoItem],
      itemAdicionalId: [null as number | null],
      cantidad: [1 as number | null, Validators.min(0)],
      descripcionManual: [''],
      precioManual: [0 as number | null, Validators.min(0)],
      monedaManual: ['ARS' as Moneda],
    });
  }

  agregarItem() {
    this.items.push(this.nuevoItem());
  }

  placeholderCantidad(itemGroup: FormGroup): string {
    const id = itemGroup.get('itemAdicionalId')?.value;
    const catalogo = this.itemsCatalogo.find(i => String(i.id) === String(id));

    switch (catalogo?.tipoCalculo) {
      case 'POR_METRO_LINEAL':
        return 'Ingrese metros';
      case 'POR_METRO_CUADRADO':
        return 'Ingrese m²';
      case 'POR_CANTIDAD':
        return 'Ingrese cantidad';
      default:
        return 'Ingrese cantidad';
    }
  }

  quitarItem(index: number) {
    this.items.removeAt(index);
  }

  private construirDTO(): cotizacionDTO {
    const raw = this.form.getRawValue();

    const itemsAdicionales: itemAdicionalCotizacionDTO[] = raw.items.map(item => {
      if (item['modo'] === 'catalogo') {
        return {
          itemAdicionalId: item['itemAdicionalId'] != null ? Number(item['itemAdicionalId']) : null,
          cantidad: item['cantidad'],
          descripcionManual: null,
          precioManual: null,
          monedaManual: null,
        };
      }
      return {
        itemAdicionalId: null,
        cantidad: null,
        descripcionManual: item['descripcionManual'],
        precioManual: item['precioManual'],
        monedaManual: item['monedaManual'],
      };
    });

    return {
      materialId: Number(raw.material),
      piletaId: raw.pileta != null ? Number(raw.pileta) : null,
      metrosCuadrados: raw.metrosCuadrados ?? 0,
      itemsAdicionales,
    };
  }

  calcular() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error.set(null);
    this.calculando.set(true);
    this.resultado.set(null);

    this.pedidosService.cotizar(this.construirDTO()).subscribe({
      next: res => {
        this.resultado.set(res);
        this.calculando.set(false);
      },
      error: err => {
        console.error(err);
        this.error.set(err?.error?.message ?? 'No se pudo calcular la cotización');
        this.calculando.set(false);
      },
    });
  }
}
