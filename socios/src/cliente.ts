// Cómo habla la pantalla con el servidor. Hay dos: src/nube.ts (la app real) y demo/ (la demostración).
import type { Acciones } from '../compartido/servicio.ts'

export type Accion = keyof Acciones
export type Dato<K extends Accion> = Awaited<ReturnType<Acciones[K]>>
export type Cuenta = Dato<'miCuenta'>

/** Un mensaje que la persona puede leer tal cual. */
export class Fallo extends Error {
  codigo: string
  constructor(mensaje: string, codigo = 'aviso') { super(mensaje); this.codigo = codigo }
}
export interface Cliente {
  demo: boolean
  llamar<K extends Accion>(accion: K, datos?: Record<string, unknown>): Promise<Dato<K>>
  /** Lo último que se vio: se pinta al abrir y es lo que queda cuando no hay internet. */
  previo<K extends Accion>(accion: K, datos?: Record<string, unknown>): Dato<K> | undefined
  ahora(): number
  sesion(): Promise<boolean>
  /** Manda el código al correo. La demostración lo regresa para enseñarlo en pantalla. */
  pideCodigo(correo: string): Promise<string | null>
  entra(correo: string, codigo: string): Promise<void>
  sal(): Promise<void>
  abre(url: string): void
  /** Llama a f cuando algo cambió y hay que volver a pedir los datos. */
  suscribe(f: () => void): () => void
  red: { hay(): boolean; suscribe(f: () => void): () => void }
  /** De dónde llegó quien crea su cuenta: el anuncio, la red o la página. */
  fuente(): string | null
  /** Solo en la demostración: los pases que se pueden leer sin cámara. */
  pases?: () => { nombre: string; texto: string }[]
  /** El sitio donde vive la app, para el QR con el que alguien crea su cuenta en el mostrador. */
  sitio: string
  whatsapp: string | null
  tienda: string | null
  privacidad: string | null
}
/** Solo leen: no hace falta refrescar la pantalla después. */
export const LEE = new Set<Accion>([
  'vitrina', 'miCuenta', 'panel', 'clases', 'planes', 'buscar', 'ficha', 'dia', 'lista', 'faltan', 'socios', 'numeros', 'horario', 'equipoLista', 'inscribir', 'pagar', 'cambiarTarjeta',
])
