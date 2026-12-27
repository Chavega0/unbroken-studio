// Cómo habla la pantalla con el servidor. Hay dos: src/nube.ts (la app real) y src/ejemplo.ts (el ejemplo dentro del celular).
import type { Ajustes, CodigoFallo } from '../compartido/tipos.ts'
import type { Accion, Acciones } from '../servidor/servicio.ts'

export type { Accion }
export type Dato<K extends Accion> = Awaited<ReturnType<Acciones[K]>>
/** Un mensaje que la persona puede leer tal cual. */
export class Fallo extends Error {
  codigo: CodigoFallo
  constructor(mensaje: string, codigo: CodigoFallo = 'aviso') { super(mensaje); this.codigo = codigo }
}
export interface Cliente {
  ejemplo: boolean
  ahora(): Date
  sesion(): Promise<boolean>
  llama<K extends Accion>(accion: K, datos?: Record<string, unknown>): Promise<Dato<K>>
  /** Lo último que se vio. Se pinta al abrir, y es lo que queda cuando no hay internet. */
  previo<K extends Accion>(accion: K, datos?: Record<string, unknown>): Dato<K> | undefined
  /** Pide el código. El ejemplo lo regresa para enseñarlo en la pantalla. */
  pideCodigo(correo: string): Promise<string | null>
  entra(correo: string, codigo: string): Promise<void>
  sal(): Promise<void>
  sube(persona: string, archivo: Blob): Promise<void>
  baja(persona: string, n: number): Promise<Blob>
  /** Abre una liga de pago y avisa cuando la persona regresa. */
  paga(liga: string, plan: string): Promise<void>
  /** Llama a f cuando algo cambió y hay que volver a pedir los datos. */
  suscribe(f: () => void): () => void
  avisa(): void
  /** Solo en el ejemplo. */
  adelanta?: (inicia: string) => void
}
/** Solo leen: no hace falta volver a pedir los datos después. */
export const LEE = new Set<Accion>(['cuenta', 'panel', 'clases', 'carta', 'pagos'])
export const SIN_AJUSTES: Ajustes = { whatsapp: null, tienda: null, sitio: null }
export const llaveDe = (accion: string, datos: Record<string, unknown> = {}) => accion + ':' + String(datos.persona ?? '')
export function emisor() { const s = new Set<() => void>(); return { suscribe: (f: () => void) => { s.add(f); return () => { s.delete(f) } }, avisa: () => { for (const f of [...s]) f() } } }
