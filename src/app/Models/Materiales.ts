import { grupoPrecio } from "./grupoPrecio";

export interface material{
    id?:number,
    nombreMaterial:string,
    tipoMaterial:string,
    grupoPrecioId?:number,
    grupoPrecio?: grupoPrecio,
    precioPorM2Individual?:number,
    valorMetroCuadrado?:number
}