export type Ambiente = 'COCINA' | 'BANIO';
export type Instalacion = 'APOYO' | 'BAJO_MESADA';
export type TipoGriferia = 'MONOCOMANDO' | 'MEZCLADORA' | 'BICOMANDO';

export const AMBIENTE_LABEL: Record<Ambiente, string> = {
  COCINA: 'Cocina',
  BANIO: 'Baño',
};

export const INSTALACION_LABEL: Record<Instalacion, string> = {
  APOYO: 'De apoyo',
  BAJO_MESADA: 'Bajo mesada',
};

export const TIPO_GRIFERIA_LABEL: Record<TipoGriferia, string> = {
  MONOCOMANDO: 'Monocomando',
  MEZCLADORA: 'Mezcladora',
  BICOMANDO: 'Bicomando',
};