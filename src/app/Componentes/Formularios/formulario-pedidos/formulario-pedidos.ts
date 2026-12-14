import { Component, inject, input, OnInit, output, signal } from '@angular/core';
import { PedidosService } from '../../../Services/pedidosService';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { pedidos } from '../../../Models/Pedidos';
import { cliente } from '../../../Models/Cliente';
import { ClienteService } from '../../../Services/ClienteService';
import { MaterialesService } from '../../../Services/MaterialesService';
import { PiletasService } from '../../../Services/PiletasService';
import { material } from '../../../Models/Materiales';
import { piletas } from '../../../Models/Piletas';
import { ActivatedRoute } from '@angular/router';
import { pediDTO } from '../../../Models/PedidosDTO';
import { Direccion } from '../../../Models/Direccion';
import { PedidoFull } from '../../../Models/PedidoFull';
import { ItemsAdicionalesService } from '../../../Services/items-adicionales-service';
import { itemAdicional } from '../../../Models/itemAdicional ';
import { DialogService } from '../../../Services/dialog-service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { griferias } from '../../../Models/Griferias';
import { TIPO_GRIFERIA_LABEL } from '../../../Models/Catalogo';

// NUEVO: buscadores (ajustá la ruta si tus componentes están en otra carpeta)
import { BuscadorSimple } from '../../buscador-simple/buscador-simple';
import { OpcionBuscador } from '../../buscador-multiple/buscador-multiple';
import { GriferiasService } from '../../../Services/griferias-service';

// NUEVO: id especial para la opción "Pileta del cliente" dentro del buscador
const PILETA_CLIENTE = -1;

@Component({
  selector: 'app-formulario-pedidos',
  imports: [ReactiveFormsModule, BuscadorSimple], // NUEVO: BuscadorSimple
  templateUrl: './formulario-pedidos.html',
  styleUrl: './formulario-pedidos.css',
})
export class FormularioPedidos implements OnInit {
  private readonly client = inject(PedidosService);
  private readonly clienteService = inject(ClienteService);
  private readonly materialesService = inject(MaterialesService);
  private readonly piletasService = inject(PiletasService);
  private readonly itemsAdicionalesService = inject(ItemsAdicionalesService);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(DialogService);
  private route = inject(ActivatedRoute);
  private readonly griferiasService = inject(GriferiasService);
  griferiasCatalogo: griferias[] = [];
  opcionesGriferias: OpcionBuscador[] = [];

  readonly pedidos = input<pedidos>();
  readonly edited = output<pedidos>();
  readonly editedDTO = output<pediDTO>();

  isEditing = signal(false);

  materiales: material[] = [];
  piletas: piletas[] = [];
  direccionesCliente = signal<Direccion[]>([]);

  // NUEVO: opciones para los buscadores
  opcionesMateriales: OpcionBuscador[] = [];
  opcionesPiletas: OpcionBuscador[] = [];
  
  clienteBusqueda: string = "";
  clientesFiltrados: cliente[] = [];
  clienteSeleccionado: cliente | null = null;
  protected itemsCatalogo: itemAdicional[] = [];

  // Para pedir el pedido una sola vez y precargar los ítems cuando estén ambos listos
  private pedidoCargado: PedidoFull | null = null;
  private itemsListos = false;

  protected readonly itemsForm = this.fb.group({
    seleccionados: this.fb.array<any>([]),
    manuales: this.fb.array<any>([])
  });

  constructor() {
    // Al cambiar de origen se limpia lo anterior para no mezclar datos
    this.form.controls.griferiaOrigen.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        this.form.controls.griferiaId.setValue(null, { emitEvent: false });
        this.form.controls.griferia.setValue('');
      });

    // Si es de la marmolería, el texto se completa con los datos de la canilla
    this.form.controls.griferiaId.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(id => {
        if (this.form.controls.griferiaOrigen.value !== 'MARMOLERIA') return;
        const g = this.griferiasCatalogo.find(x => x.id === id);
        this.form.controls.griferia.setValue(
          g ? `${TIPO_GRIFERIA_LABEL[g.tipo]} - ${g.modelo} (${g.codigo})` : ''
        );
      });
  }

  get seleccionadosArray() {
    return this.itemsForm.get('seleccionados') as FormArray;
  }

  get manualesArray() {
    return this.itemsForm.get('manuales') as FormArray;
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');

    // Cargar el pedido (una sola vez)
    if (id) {
      this.isEditing.set(true);

      this.client.getById(Number(id)).subscribe({
        next: pedido => {
          this.pedidoCargado = pedido;
          this.rellenarFormulario(pedido);
          if (this.itemsListos) this.precargarItemsAdicionales(pedido);
        },
        error: () => console.error("Error obteniendo pedido")
      });
    }

    // Cargar materiales
    this.materialesService.getAll().subscribe({
      next: data => {
        this.materiales = data;
        this.opcionesMateriales = data.map(m => ({
          id: m.id!,
          etiqueta: m.nombreMaterial,
          detalle: m.valorMetroCuadrado != null ? `$${m.valorMetroCuadrado}/m²` : '',
        }));
      },
      error: () => console.error("Error cargando materiales")
    });

    // Cargar piletas
    this.cargarPiletas();
    this.griferiasService.getAll().subscribe({
      next: data => {
        console.log('Griferías recibidas:', data);
        this.griferiasCatalogo = data;
        this.opcionesGriferias = data.map(g => ({
          id: g.id!,
          etiqueta: `${g.modelo} (${g.codigo})`,
          detalle: `${TIPO_GRIFERIA_LABEL[g.tipo]} · stock ${g.cantidad}`,
        }));
      },
      error: err => console.error('Error cargando griferías', err)
    });

    // Cargar ítems adicionales
    this.itemsAdicionalesService.getActivos().subscribe({
      next: data => {
        this.itemsCatalogo = data;
        this.seleccionadosArray.clear();
        data.forEach(item => this.seleccionadosArray.push(this.crearControlItem(item)));

        this.itemsListos = true;
        if (this.pedidoCargado) this.precargarItemsAdicionales(this.pedidoCargado);
      },
      error: () => console.error("Error cargando ítems adicionales")
    });
  }

  // ---------------------- Formulario ----------------------
  protected readonly form = this.fb.group({
    observaciones: [''],

    cliente: [null as number | null, Validators.required],

    material: [null as number | null, Validators.required],
    // null = sin pileta, -1 = pileta del cliente, o el id de la pileta del catálogo
    pileta: [null as number | null],

    griferia: ['', Validators.required],
    griferiaOrigen: ['CLIENTE' as 'MARMOLERIA' | 'CLIENTE'],
    griferiaId: [null as number | null],
    moldura: [''],
    senia: [0, [Validators.required, Validators.min(0)]],
    fechaEntrega: ['', Validators.required],
    fechaEmision: [{ value: new Date().toISOString().substring(0, 10), disabled: true }, Validators.required],
    metrosCuadrados: [0, [Validators.required, Validators.min(0)]],

    direccion: this.fb.group({
      calle: ['', Validators.required],
      numero: ['', Validators.required],
      localidad: ['', Validators.required],
    }),

    valorTotal: [0],
    descuento: [0],
  });

  get direccion() {
    return this.form.get('direccion') as FormGroup;
  }

  // ---------------------- Buscar cliente ----------------------
  onClienteSearch(valor: string) {
    this.clienteBusqueda = valor;
    this.buscarClienteBackend(valor);
  }

  buscarClienteBackend(texto: string) {
    if (!texto || texto.length < 2) {
      this.clientesFiltrados = [];
      return;
    }

    const esDni = /^[0-9]+$/.test(texto);
    const filtros = esDni ? { dni: Number(texto) } : { nombre: texto };

    this.clienteService.buscar(filtros).subscribe({
      next: clientes => this.clientesFiltrados = clientes,
      error: () => this.clientesFiltrados = []
    });
  }

  seleccionarCliente(c: cliente) {
    this.clienteSeleccionado = c;
    this.clienteBusqueda = `${c.nombre} ${c.apellido}`;
    this.form.patchValue({ cliente: c.dni });

    // cargar direcciones
    this.clienteService.getDireccionesByDni(c.dni).subscribe({
      next: (dirs) => {
        this.direccionesCliente.set(dirs);

        // limpiar campos de dirección si cambio de cliente
        this.direccion.reset();
      }
    });

    this.clientesFiltrados = [];
  }

  onDireccionSeleccionada(event: any) {
    const index = event.target.value;

    if (index === "" || index === null) {
      this.direccion.reset();
      return;
    }

    const seleccionada = this.direccionesCliente()[index];

    this.direccion.patchValue({
      calle: seleccionada.calle,
      numero: seleccionada.numero,
      localidad: seleccionada.localidad
    });
  }

  //--------------------- Buscar el pedido ------------------------

  cargarPedidoParaEditar(id: number) {
    this.client.getById(id).subscribe({
      next: (pedido) => {
        this.rellenarFormulario(pedido);
      },
      error: (err) => {
        console.error("Error cargando pedido:", err);
        this.dialog.alert("No se pudo cargar el pedido");
      }
    });
  }

  private crearControlItem(item: itemAdicional) {
    return this.fb.group({
      itemAdicionalId: [item.id],
      nombre: [item.nombre],
      tipoCalculo: [item.tipoCalculo],
      incluido: [false],
      cantidad: [item.tipoCalculo === 'FIJO' ? 1 : null]
    });
  }

  private precargarItemsAdicionales(pedido: any) {
    if (!pedido.itemsAdicionales) return;

    pedido.itemsAdicionales.forEach((pia: any) => {
      if (pia.itemAdicional) {
        const control = this.seleccionadosArray.controls.find(
          c => c.get('itemAdicionalId')!.value === pia.itemAdicional.id
        );
        if (control) {
          control.patchValue({ incluido: true, cantidad: pia.cantidad });
        }
      } else {
        this.manualesArray.push(this.fb.group({
          descripcionManual: [pia.descripcionManual, Validators.required],
          precioManual: [pia.precioManual, [Validators.required, Validators.min(0.01)]],
          monedaManual: [pia.monedaManual ?? 'ARS', Validators.required]
        }));
      }
    });
  }

  agregarItemManual() {
    this.manualesArray.push(this.fb.group({
      descripcionManual: ['', Validators.required],
      precioManual: [0, [Validators.required, Validators.min(0.01)]],
      monedaManual: ['ARS', Validators.required]
    }));
  }

  eliminarItemManual(index: number) {
    this.manualesArray.removeAt(index);
  }

  etiquetaUnidad(tipoCalculo: string): string {
    switch (tipoCalculo) {
      case 'POR_METRO_LINEAL': return 'metros lineales';
      case 'POR_METRO_CUADRADO': return 'm²';
      case 'POR_CANTIDAD': return 'unidades';
      default: return '';
    }
  }

  rellenarFormulario(pedido: PedidoFull) {
    // CAMBIO: ahora es un número (id de la pileta, -1 = del cliente, null = sin pileta)
    const valorPileta = pedido.pileta?.id != null
      ? pedido.pileta.id
      : (pedido.piletaDeCliente ? PILETA_CLIENTE : null);

    this.form.patchValue({
      observaciones: pedido.observaciones,
      cliente: pedido.cliente.dni,
      material: pedido.material.id,
      pileta: valorPileta,
      griferia: pedido.griferia,
      moldura: pedido.moldura,
      senia: pedido.senia,
      fechaEntrega: pedido.fechaEntrega,
      fechaEmision: pedido.fechaEmision,
      metrosCuadrados: pedido.metrosCuadrados,
      descuento: pedido.descuento,
      direccion: {
        calle: pedido.direccion.calle,
        numero: pedido.direccion.numero.toString(),
        localidad: pedido.direccion.localidad
      }
    });

    // opcional: seleccionar cliente automáticamente
    this.clienteBusqueda = `${pedido.cliente.nombre} ${pedido.cliente.apellido}`;
    this.clienteSeleccionado = pedido.cliente;
    this.direccionesCliente.set(pedido.cliente.direcciones);
  }

  // ---------------------- Construir pedido ----------------------
  private construirPedidoParaBackend(): pediDTO {
    const raw = this.form.getRawValue();

    const itemsSeleccionados = this.seleccionadosArray.controls
      .filter(c => c.get('incluido')!.value)
      .map(c => ({
        itemAdicionalId: c.get('itemAdicionalId')!.value,
        cantidad: c.get('cantidad')!.value ?? 1
      }));

    const itemsManuales = this.manualesArray.controls.map(c => ({
      itemAdicionalId: null,
      cantidad: null,
      descripcionManual: c.get('descripcionManual')!.value,
      precioManual: c.get('precioManual')!.value,
      monedaManual: c.get('monedaManual')!.value
    }));

    // CAMBIO: la pileta ahora es número
    const piletaValue = raw.pileta;
    const piletaId = piletaValue != null && piletaValue !== PILETA_CLIENTE ? piletaValue : null;
    const piletaDeCliente = piletaValue === PILETA_CLIENTE;

    return {
      observaciones: raw.observaciones ?? '',
      clienteDni: raw.cliente!,
      materialId: raw.material!,
      piletaId,
      piletaDeCliente,

      senia: raw.senia ?? 0,
      griferia: raw.griferia!,
      griferiaId: raw.griferiaOrigen === 'MARMOLERIA' ? raw.griferiaId : null,
      moldura: raw.moldura || '',
      fechaEntrega: raw.fechaEntrega!,
      fechaEmision: raw.fechaEmision!,
      metrosCuadrados: raw.metrosCuadrados!,
      descuento: raw.descuento ?? 0,

      direccion: {
        calle: raw.direccion!.calle!,
        numero: raw.direccion!.numero!,
        localidad: raw.direccion!.localidad!
      },

      itemsAdicionales: [...itemsSeleccionados, ...itemsManuales]
    };
  }

  // ---------------------- Guardar ----------------------
  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dto = this.construirPedidoParaBackend();
    const id = this.route.snapshot.paramMap.get('id');

    // MODO EDICIÓN
    if (id) {
      this.client.modificarPedido(Number(id), dto).subscribe({
        next: () => {
          this.dialog.alert("Pedido modificado correctamente");
        },
        error: (err) => {
          console.error(err);
          this.dialog.alert("Error al modificar el pedido");
        }
      });

      return;
    }

    // MODO ALTA
    this.client.agregarPedido(dto).subscribe({
      next: () => {
        this.dialog.alert("Pedido guardado correctamente");
        this.form.reset();
         this.form.patchValue({
          fechaEmision: new Date().toISOString().substring(0, 10),
          griferiaOrigen: 'CLIENTE'
        });
        this.editedDTO.emit(dto);
      },
      error: (err) => {
        console.error(err);
        this.dialog.alert("Error al guardar el pedido");
      }
    });
  }

  // Carga (o recarga) las piletas y arma las opciones del buscador
  cargarPiletas() {
    this.piletasService.getAll().subscribe({
      next: data => {
        this.piletas = data;
        this.opcionesPiletas = [
          { id: PILETA_CLIENTE, etiqueta: 'Pileta del cliente', detalle: '' },
          ...data.map(p => ({
            id: p.id!,
            etiqueta: `${p.marca} ${p.modelo}`,
            detalle: `${p.largo}×${p.ancho}`,
          })),
        ];
      },
      error: () => console.error("Error cargando piletas")
    });
  }
}