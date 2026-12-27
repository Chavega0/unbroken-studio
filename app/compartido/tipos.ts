// Lo que viaja entre la app y el servidor.
import type { Cosa, Estatus, Plan } from './reglas.ts'

export interface Clase {
  id: string; inicia: string; fecha: string; hora: string; nombre: string; coach: string | null; corre: boolean
  /** Lugares libres para esta persona. Nulo cuando la clase no tiene tope. */
  libres: number | null
  estado: 'abierta' | 'llena' | 'cerrada'
  mia: 'apartada' | 'espera' | null
  cita: string | null
}
export interface Reserva { cita: string; clase: string; inicia: string; fecha: string; hora: string; nombre: string; coach: string | null }
export interface Permisos { palabras: boolean; mandar: boolean; llamadas: boolean; fotos: boolean }
export interface Ajustes { whatsapp: string | null; tienda: string | null; sitio: string | null }
export interface Cuenta { id: string; correo: string; completa: boolean; personas: { id: string; nombre: string; kid: boolean }[]; ajustes: Ajustes }
export interface Panel {
  persona: { id: string; nombre: string; correo: string | null; whatsapp: string | null; kid: boolean; meta: string | null; freno: string | null; talla: string | null; dias: number[]; hora: string | null; coach: string | null; desde: string | null }
  estatus: Estatus
  plan: { nombre: string; precio: string | null } | null
  prueba: 'disponible' | 'apartada' | 'tomada' | 'no_llego'
  reservas: Reserva[]
  espera: { clase: string; fecha: string; hora: string; nombre: string }[]
  /** La clase en la que ya se puede registrar la llegada. */
  llegar: Reserva | null
  hits: { total: number; clases: number; siguiente: { hits: number; nombre: string; faltan: number } | null }
  semanas: { lunes: string; corazones: number }[]
  tope: number
  /** Ya registró una clase hoy. */
  vinoHoy: boolean
  premios: { cosa: Cosa; hits: number; nombre: string; estado: 'entregado' | 'recoger' | 'falta' }[]
  carta: { hay: boolean; fecha: string | null; hojas: number; voz: boolean; abre: string | null; abierta: boolean }
  permisos: Permisos
  /** Ocho clases en las primeras cuatro semanas. Nulo cuando ya pasó. */
  garantia: { van: number; hasta: string } | null
}
export interface Carta { texto: string; respuesta: string; fecha: string | null; archivos: { n: number; tipo: 'foto' | 'voz' }[]; permisos: Permisos }
export interface Llegada { ya: boolean; antes: number; despues: number; corazones: number; tope: number; premio: { cosa: Cosa; nombre: string } | null; clase: string }
export interface Pago { fecha: string; monto: number; concepto: string; estado: 'pagado' | 'pendiente' | 'fallido' | 'devuelto'; forma: string | null }
export interface Pagos { planes: (Plan & { liga: string | null; quedan: number | null })[]; hechos: Pago[]; tarjeta: string | null; cambiar: string | null; cancela: boolean; fallo: boolean }
/** Los errores que la persona puede leer tal cual. */
export type CodigoFallo = 'aviso' | 'dato' | 'entra' | 'llena' | 'pago' | 'red' | 'falla' | 'espera'
