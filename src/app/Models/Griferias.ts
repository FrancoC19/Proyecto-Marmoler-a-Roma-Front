import { Ambiente, TipoGriferia } from './Catalogo';

export interface griferias{
    id?:number,
    marca:string,
    modelo:string,
    codigo:string,
    costo:number,
    precio:number,
    ambiente:Ambiente,
    tipo:TipoGriferia,
    cantidad:number
}