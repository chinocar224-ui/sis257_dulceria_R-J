import type { Producto } from './producto'

export interface Promocion {
  id: number
  idProducto: number
  nombre: string
  porcentaje: number
  fechaInicio: string
  fechaFin: string
  activa: boolean
  producto?: Producto
}
