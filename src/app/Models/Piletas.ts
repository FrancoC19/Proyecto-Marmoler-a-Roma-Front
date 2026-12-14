import { Ambiente, Instalacion } from './Catalogo';

export interface piletas{
    id?:number,
    marca:string,
    modelo:string,
    largo:number,
    ancho:number,
    profundidad:number,
    valor:number,
    costo?:number | null,
    cantidad:number,
    ambiente:Ambiente,
    instalacion?:Instalacion | null
}