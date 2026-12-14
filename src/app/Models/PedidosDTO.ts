export interface pediDTO {
  observaciones: string;
  clienteDni: number;
  materialId: number;
  piletaId: number | null;
  piletaDeCliente: boolean;

  senia: number;
  griferia: string;
  griferiaId?: number | null;
  moldura: string;
  fechaEntrega: string;
  fechaEmision: string;
  metrosCuadrados: number;
  descuento: number;

  direccion: {
    calle: string;
    numero: string;
    localidad: string;
  };

  itemsAdicionales: itemPedidoDTO[];
}

export interface itemPedidoDTO {
  itemAdicionalId: number | null;
  cantidad: number | null;
  descripcionManual?: string;
  precioManual?: number;
  monedaManual?: string;
}
