export type Moneda = 'ARS' | 'USD';

export interface itemAdicionalCotizacionDTO {
  itemAdicionalId: number | null;
  cantidad: number | null;
  descripcionManual: string | null;
  precioManual: number | null;
  monedaManual: Moneda | null;
}

export interface cotizacionDTO {
  materialId: number;
  piletaId: number | null;
  metrosCuadrados: number;
  itemsAdicionales: itemAdicionalCotizacionDTO[];
}

export interface cotizacionResultado {
  moneda: Moneda;
  totalMaterial: number;
  totalPileta: number;
  totalManoDeObra: number;
  total: number;
}
