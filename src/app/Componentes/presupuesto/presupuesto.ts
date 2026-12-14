import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { MaterialesService } from '../../Services/MaterialesService';
import { PiletasService } from '../../Services/PiletasService';
import { GriferiasService } from '../../Services/griferias-service';
import { ItemsAdicionalesService } from '../../Services/items-adicionales-service';
import { PedidosService } from '../../Services/pedidosService';
import { material } from '../../Models/Materiales';
import { piletas } from '../../Models/Piletas';
import { griferias } from '../../Models/Griferias';
import { itemAdicional } from '../../Models/itemAdicional ';
import { cotizacionDTO, cotizacionResultado, itemAdicionalCotizacionDTO } from '../../Models/Cotizacion';
import { AMBIENTE_LABEL } from '../../Models/Catalogo';
import { BuscadorMultiple, OpcionBuscador } from '../buscador-multiple/buscador-multiple';

// Completá con los datos reales del negocio (salen en el encabezado del PDF)
const NEGOCIO = {
  nombre: 'Marmolería Roma',
  telefono: '2236171892',
  direccion: 'Fortunato de la plaza 5545',
  email: 'marmolesroma@hotmail.com',
};
const CONDICIONES = [
  'Validez del presupuesto: 7 días.',
  'Seña: 50% para iniciar el trabajo.',
  'Los complementos (piletas y grifería) se suman al precio de la opción elegida.',
];

const fmt = (n: number, m = 'ARS') =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: m, maximumFractionDigits: 0 }).format(n);

interface Opcion { material: material; res: cotizacionResultado; }

@Component({
  selector: 'app-presupuesto',
  imports: [ReactiveFormsModule, CurrencyPipe, BuscadorMultiple],
  templateUrl: './presupuesto.html',
  styleUrl: './presupuesto.css',
})
export class Presupuesto implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly materialesService = inject(MaterialesService);
  private readonly piletasService = inject(PiletasService);
  private readonly griferiasService = inject(GriferiasService);
  private readonly itemsService = inject(ItemsAdicionalesService);
  private readonly pedidosService = inject(PedidosService);

  materiales: material[] = [];
  piletas: piletas[] = [];
  griferias: griferias[] = [];
  itemsCatalogo: itemAdicional[] = [];

  // opciones para los buscadores
  opcionesMateriales: OpcionBuscador[] = [];
  opcionesPiletas: OpcionBuscador[] = [];
  opcionesGriferias: OpcionBuscador[] = [];

  materialesSel = signal<number[]>([]);
  piletasSel = signal<number[]>([]);
  griferiasSel = signal<number[]>([]);
  opciones = signal<Opcion[]>([]);
  elegida = signal<number | null>(null);
  calculando = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    cliente: [''],
    telefono: [''],
    mesadas: this.fb.array<FormGroup>([]),
    items: this.fb.array<FormGroup>([]),
  });

  get mesadas() { return this.form.controls.mesadas as FormArray<FormGroup>; }
  get items() { return this.form.controls.items as FormArray<FormGroup>; }

  piletasElegidas = computed(() => this.piletas.filter(p => this.piletasSel().includes(p.id!)));
  griferiasElegidas = computed(() => this.griferias.filter(g => this.griferiasSel().includes(g.id!)));
  totalComplementos = computed(() =>
    this.piletasElegidas().reduce((s, p) => s + (p.valor ?? 0), 0) +
    this.griferiasElegidas().reduce((s, g) => s + (g.precio ?? 0), 0));
  opcionElegida = computed(() => this.opciones().find(o => o.material.id === this.elegida()) ?? null);

  ngOnInit() {
    this.materialesService.getAll().subscribe(d => {
      this.materiales = d;
      this.opcionesMateriales = d.map(m => ({
        id: m.id!,
        etiqueta: m.nombreMaterial,
        detalle: m.valorMetroCuadrado != null ? `${fmt(m.valorMetroCuadrado)}/m²` : '',
      }));
    });
    this.piletasService.getAll().subscribe(d => {
      this.piletas = d;
      this.opcionesPiletas = d.map(p => ({
        id: p.id!,
        etiqueta: `${p.marca} ${p.modelo}`,
        detalle: `${AMBIENTE_LABEL[p.ambiente] ?? ''} · ${fmt(p.valor)}`,
      }));
    });
    this.griferiasService.getAll().subscribe(d => {
      this.griferias = d;
      this.opcionesGriferias = d.map(g => ({
        id: g.id!,
        etiqueta: `${g.modelo} (${g.codigo})`,
        detalle: fmt(g.precio),
      }));
    });
    this.itemsService.getActivos().subscribe(d => this.itemsCatalogo = d);
    this.agregarMesada();
  }

  // ---- mesadas ----
  agregarMesada() {
    this.mesadas.push(this.fb.group({ descripcion: ['Mesada'], largo: [0], ancho: [0], cantidad: [1] }));
  }
  quitarMesada(i: number) { this.mesadas.removeAt(i); }

  m2Total(): number {
    return this.mesadas.getRawValue()
      .reduce((s, m) => s + (m['largo'] * m['ancho'] / 10000) * m['cantidad'], 0);
  }
  mlTotal(): number {
    return this.mesadas.getRawValue()
      .reduce((s, m) => s + (m['largo'] / 100) * m['cantidad'], 0);
  }

  // ---- mano de obra ----
  agregarItem() {
    this.items.push(this.fb.group({ itemAdicionalId: [null as number | null], cantidad: [1] }));
  }
  quitarItem(i: number) { this.items.removeAt(i); }

  alElegirItem(i: number) {
    const g = this.items.at(i);
    const cat = this.itemsCatalogo.find(c => String(c.id) === String(g.value['itemAdicionalId']));
    let cant = 1;
    if (cat?.tipoCalculo === 'POR_METRO_CUADRADO') cant = +this.m2Total().toFixed(2);
    if (cat?.tipoCalculo === 'POR_METRO_LINEAL') cant = +this.mlTotal().toFixed(2);
    g.patchValue({ cantidad: cant });
  }

  // ---- cálculo ----
  calcular() {
    if (this.materialesSel().length === 0 || this.m2Total() <= 0) {
      this.error.set('Cargá al menos una mesada con medidas y elegí un material');
      return;
    }
    this.error.set(null);
    this.calculando.set(true);
    this.elegida.set(null);

    const itemsDTO: itemAdicionalCotizacionDTO[] = this.items.getRawValue()
      .filter(i => i['itemAdicionalId'] != null)
      .map(i => ({
        itemAdicionalId: Number(i['itemAdicionalId']),
        cantidad: i['cantidad'],
        descripcionManual: null, precioManual: null, monedaManual: null,
      }));

    const mats = this.materiales.filter(m => this.materialesSel().includes(m.id!));
    const llamadas = mats.map(m => {
      const dto: cotizacionDTO = {
        materialId: m.id!, piletaId: null,
        metrosCuadrados: +this.m2Total().toFixed(2),
        itemsAdicionales: itemsDTO,
      };
      return this.pedidosService.cotizar(dto);
    });

    forkJoin(llamadas).subscribe({
      next: res => {
        this.opciones.set(res.map((r, i) => ({ material: mats[i], res: r })));
        this.calculando.set(false);
      },
      error: err => {
        this.error.set(err?.error?.message ?? 'No se pudo calcular el presupuesto');
        this.calculando.set(false);
      },
    });
  }

  // ---- PDF ----
  private th(text: string, align: 'left' | 'right' | 'center' = 'left') {
    return { text, bold: true, color: '#ffffff', fillColor: '#700000', alignment: align, margin: [4, 4, 4, 4] };
  }
  private td(text: any, extra: any = {}) {
    return { text, margin: [4, 4, 4, 4], ...extra };
  }

  private docDefinition(): any {
    const v = this.form.getRawValue();
    const comp = this.totalComplementos();
    const hayComp = this.piletasElegidas().length + this.griferiasElegidas().length > 0;
    const hoy = new Date().toLocaleDateString('es-AR');

    const contacto = [NEGOCIO.telefono, NEGOCIO.direccion, NEGOCIO.email].filter(Boolean).join('  ·  ');

    const mesadasBody = [
      [this.th('Descripción'), this.th('Largo (cm)', 'right'), this.th('Ancho (cm)', 'right'), this.th('Cant.', 'right')],
      ...this.mesadas.getRawValue().map(m => [
        this.td(m['descripcion']),
        this.td(m['largo'], { alignment: 'right' }),
        this.td(m['ancho'], { alignment: 'right' }),
        this.td(m['cantidad'], { alignment: 'right' }),
      ]),
    ];

    const opcionesHeader = [this.th('Material'), this.th('Material', 'right'), this.th('Mano de obra', 'right'), this.th('Total', 'right')];
    if (hayComp) opcionesHeader.push(this.th('Total con complementos', 'right'));

    const opcionesBody = [
      opcionesHeader,
      ...this.opciones().map(o => {
        const resaltar = o.material.id === this.elegida() ? { fillColor: '#fbf0f0' } : {};
        const fila: any[] = [
          this.td(o.material.nombreMaterial, { bold: true, ...resaltar }),
          this.td(fmt(o.res.totalMaterial, o.res.moneda), { alignment: 'right', ...resaltar }),
          this.td(fmt(o.res.totalManoDeObra, o.res.moneda), { alignment: 'right', ...resaltar }),
          this.td(fmt(o.res.total, o.res.moneda), { alignment: 'right', bold: true, ...resaltar }),
        ];
        if (hayComp) {
          fila.push(this.td(o.res.moneda === 'ARS' ? fmt(o.res.total + comp) : '—',
            { alignment: 'right', bold: true, ...resaltar }));
        }
        return fila;
      }),
    ];

    const compBody: any[] = [
      [this.th('Complemento'), this.th('Precio', 'right')],
      ...this.piletasElegidas().map(p => [this.td(`Pileta ${p.marca} ${p.modelo}`), this.td(fmt(p.valor), { alignment: 'right' })]),
      ...this.griferiasElegidas().map(g => [this.td(`Grifería ${g.modelo} (${g.codigo})`), this.td(fmt(g.precio), { alignment: 'right' })]),
    ];

    const tablaLayout = {
      hLineColor: () => '#e0d0d0',
      vLineColor: () => '#e0d0d0',
      hLineWidth: () => 0.5,
      vLineWidth: () => 0.5,
    };

    return {
      pageSize: 'A4',
      pageMargins: [40, 40, 40, 50],
      content: [
        {
          columns: [
            [
              { text: NEGOCIO.nombre, fontSize: 22, bold: true, color: '#700000' },
              ...(contacto ? [{ text: contacto, fontSize: 9, color: '#555555', margin: [0, 2, 0, 0] }] : []),
            ],
            { text: [{ text: 'PRESUPUESTO\n', bold: true, fontSize: 14 }, { text: hoy, fontSize: 10 }], alignment: 'right' },
          ],
        },
        { canvas: [{ type: 'line', x1: 0, y1: 4, x2: 515, y2: 4, lineWidth: 2, lineColor: '#700000' }], margin: [0, 6, 0, 12] },

        { text: [{ text: 'Cliente: ', bold: true }, v.cliente || '—'], margin: [0, 0, 0, 12] },

        { text: 'Medidas', style: 'sub' },
        { table: { headerRows: 1, widths: ['*', 'auto', 'auto', 'auto'], body: mesadasBody }, layout: tablaLayout },
        {
          text: `Total: ${this.m2Total().toFixed(2)} m² · ${this.mlTotal().toFixed(2)} ml`,
          fontSize: 9, color: '#555555', margin: [0, 3, 0, 12],
        },

        { text: 'Opciones por material', style: 'sub' },
        {
          table: { headerRows: 1, widths: hayComp ? ['*', 'auto', 'auto', 'auto', 'auto'] : ['*', 'auto', 'auto', 'auto'], body: opcionesBody },
          layout: tablaLayout, margin: [0, 0, 0, 12],
        },

        ...(hayComp ? [
          { text: 'Complementos opcionales', style: 'sub' },
          { table: { headerRows: 1, widths: ['*', 'auto'], body: compBody }, layout: tablaLayout },
          { text: `Total complementos: ${fmt(comp)} (se suma al precio de la opción elegida)`, fontSize: 9, italics: true, margin: [0, 3, 0, 12] },
        ] : []),

        { text: 'Condiciones', style: 'sub', margin: [0, 10, 0, 4] },
        { ul: CONDICIONES, fontSize: 9, color: '#444444' },
      ],
      footer: (page: number, pages: number) => ({
        text: `${NEGOCIO.nombre} — Página ${page} de ${pages}`,
        alignment: 'center', fontSize: 8, color: '#888888', margin: [0, 15, 0, 0],
      }),
      styles: {
        sub: { fontSize: 12, bold: true, color: '#700000', margin: [0, 6, 0, 4] },
      },
    };
  }

  // Carga pdfmake bajo demanda y soporta tanto la versión 0.2 como la 0.3
  private async crearPdf() {
    // @ts-ignore
    const pm: any = await import('pdfmake/build/pdfmake');
    // @ts-ignore
    const ff: any = await import('pdfmake/build/vfs_fonts');
    const pdfMake = pm.default ?? pm;
    const fonts = ff.default ?? ff;
    const vfs = fonts?.pdfMake?.vfs ?? fonts?.vfs ?? fonts;
    if (typeof pdfMake.addVirtualFileSystem === 'function') pdfMake.addVirtualFileSystem(vfs);
    else pdfMake.vfs = vfs;
    return pdfMake.createPdf(this.docDefinition());
  }

  private nombreArchivo() {
    const c = (this.form.value.cliente ?? '').trim().replace(/\s+/g, '_');
    return `Presupuesto${c ? '_' + c : ''}.pdf`;
  }

  async descargarPdf() {
    try {
      const pdf = await this.crearPdf();
      pdf.download(this.nombreArchivo());
    } catch (e) {
      console.error(e);
      this.error.set('No se pudo generar el PDF');
    }
  }

  // En el celular abre el menú de compartir con el PDF adjunto (WhatsApp, mail, etc.)
  async compartirPdf() {
    try {
      const pdf = await this.crearPdf();
      const blob: Blob = await new Promise(res => pdf.getBlob(res));
      const file = new File([blob], this.nombreArchivo(), { type: 'application/pdf' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Presupuesto' });
      } else {
        pdf.download(this.nombreArchivo()); // en la PC: se descarga
      }
    } catch (e) {
      console.error(e);
    }
  }

  abrirWhatsapp() {
    const tel = (this.form.value.telefono ?? '').replace(/\D/g, '');
    const msg = `Hola ${this.form.value.cliente ?? ''}, te paso el presupuesto de ${NEGOCIO.nombre}.`;
    window.open(`https://wa.me/${tel}?text=${encodeURIComponent(msg)}`, '_blank');
  }
}