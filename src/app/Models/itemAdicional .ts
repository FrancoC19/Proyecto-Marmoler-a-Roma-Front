export interface itemAdicional {
  id?: number,
  nombre: string,
  tipoCalculo: string,   // 'FIJO' | 'POR_METRO_LINEAL' | 'POR_METRO_CUADRADO' | 'POR_CANTIDAD'
  precio: number,
  moneda: string,        // 'ARS' | 'USD'
  activo?: boolean
}