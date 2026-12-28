// Las reglas del estudio. No dependen de dónde se guardan los datos.
import { diasEntre, diaSemana, masDias, masMeses } from './fechas.ts'

export const HITS_POR_CLASE = 12
/** Cada corazón son los doce HITs de una clase. Son cinco por semana. */
export const CORAZONES = 5
/** Kids tiene clase de lunes a jueves: su semana completa son cuatro. */
export const CORAZONES_KIDS = 4
/** Días que hay para pagar sin perder la entrada, y días antes en que se avisa. */
export const MARGEN = 5
export const AVISO = 5
/** Con cuántos días de anticipación se aparta y cuántos lugares guarda cada clase para quien viene a probar. */
export const ANTICIPACION = 7
export const LUGARES_PRUEBA = 2
/** Desde cuántos minutos antes de la clase, y hasta cuántos después de que empezó, se registra la llegada. */
export const LLEGADA = { antes: 40, despues: 75 }
/** Un lugar que se libera se asigna solo si faltan más de estos minutos. */
export const ESPERA_MINIMA = 120

export type Cosa = 'playera_ubkn' | 'reconocimiento' | 'playera_negra'
export const PREMIOS: readonly { hits: number; cosa: Cosa; nombre: string; nota: string }[] = [
  { hits: 100, cosa: 'playera_ubkn', nombre: 'Playera UBKN', nota: 'Se entrega en recepción' },
  { hits: 500, cosa: 'reconocimiento', nombre: 'Reconocimiento', nota: 'Frente al grupo' },
  { hits: 1000, cosa: 'playera_negra', nombre: 'Playera negra', nota: 'No está a la venta' },
]
/** La siguiente meta. */
export function avance(total: number) {
  const s = PREMIOS.find((x) => total < x.hits)
  return { total, siguiente: s ? { hits: s.hits, nombre: s.nombre, faltan: s.hits - total } : null }
}
export const metasCruzadas = (antes: number, despues: number) => PREMIOS.filter((x) => antes < x.hits && despues >= x.hits)
export const clasesPara = (hits: number) => Math.ceil(hits / HITS_POR_CLASE)

export type Clave = 'prueba' | 'corriente' | 'por_vencer' | 'pendiente' | 'vencido' | 'pausa' | 'baja'
export interface Estatus {
  clave: Clave
  entra: boolean            // ¿puede apartar y entrar hoy?
  proximo: string | null    // siguiente pago
  limite: string | null     // último día para pagar sin perder la entrada
  automatico: boolean       // la tarjeta se cobra sola
  fallo: boolean            // el último cobro no pasó y todavía se puede arreglar
  termina: string | null    // ya canceló: hasta cuándo entrena
  pausa: string | null      // cuándo regresa, si ya se sabe
}
/** «detenido»: el cobro está en pausa. «fallo»: el último cobro no pasó. */
export interface Pagado { plan: string | null; hasta: string | null; pausa: string | null; detenido: boolean; cancelado: boolean; fallo: boolean; automatico: boolean }

/** El estatus sale siempre de las fechas. */
export function estatusDe(m: Pagado, hoy: string): Estatus {
  if (!m.hasta) return { clave: 'prueba', entra: false, proximo: null, limite: null, automatico: false, fallo: false, termina: null, pausa: null }
  const base = { proximo: m.hasta, limite: masDias(m.hasta, MARGEN), automatico: m.automatico, fallo: false, termina: null, pausa: null }, debe = { ...base, fallo: m.fallo }
  if (m.cancelado) return { ...base, clave: hoy <= m.hasta ? 'corriente' : 'baja', entra: hoy <= m.hasta, termina: m.hasta, automatico: false }
  if (m.pausa && hoy < m.pausa) return { ...base, clave: 'pausa', entra: false, pausa: m.pausa }
  if (m.detenido && hoy > m.hasta) return { ...base, clave: 'pausa', entra: false }
  if (hoy < masDias(m.hasta, -AVISO)) return { ...base, clave: 'corriente', entra: true }
  // Si el cobro ya no pasó, el aviso sale desde ese mismo día.
  if (hoy < m.hasta || (hoy === m.hasta && !m.fallo)) return { ...debe, clave: 'por_vencer', entra: true }
  if (hoy <= base.limite) return { ...debe, clave: 'pendiente', entra: true }
  // Un mes sin pagar ya no es un pago atrasado: la persona se fue y puede regresar cuando quiera.
  return diasEntre(m.hasta, hoy) > 45 ? { ...base, clave: 'baja', entra: false } : { ...debe, clave: 'vencido', entra: false }
}
/** ¿Su plan alcanza para una clase de ese día? Sin plan todavía, lo único apartado es su clase de prueba. */
export function cubre(e: Estatus, fecha: string): boolean {
  if (e.clave === 'prueba') return true
  if (e.termina) return fecha <= e.termina
  if (e.clave === 'pausa') return e.pausa !== null && fecha >= e.pausa
  return e.entra
}

export const lunesDe = (fecha: string) => masDias(fecha, 1 - diaSemana(fecha))
/** Corazones por semana, de lunes a domingo. Cada clase llena uno, también si son dos el mismo día. La primera semana es la de hoy. */
export function semanas(dias: readonly string[], hoy: string, cuantas: number, tope: number) {
  const lunes = lunesDe(hoy)
  return Array.from({ length: cuantas }, (_, i) => {
    const a = masDias(lunes, -7 * i), b = masDias(a, 6)
    return { lunes: a, corazones: Math.min(tope, dias.filter((d) => d >= a && d <= b).length) }
  })
}
/** Faltas seguidas: días fijos que ya pasaron desde la última vez que vino. Venir a cualquier clase la regresa a cero. */
export function faltas(x: { fijos: readonly number[]; desde: string; ultima: string | null; ayer: string; cerrados: readonly string[] }) {
  let n = 0
  for (let d = x.ultima && x.ultima >= x.desde ? masDias(x.ultima, 1) : x.desde; d <= x.ayer && n < 99; d = masDias(d, 1)) if (x.fijos.includes(diaSemana(d)) && !x.cerrados.includes(d)) n++
  return n
}
/** Lugares libres: cada clase guarda algunos para quien viene a probar. */
export function lugares(cupo: number, socios: number, pruebas: number, guardados = LUGARES_PRUEBA) {
  const libres = Math.max(0, cupo - socios - pruebas)
  return { prueba: Math.min(libres, Math.max(0, guardados - pruebas)), socio: Math.max(0, Math.min(libres, cupo - socios - Math.max(pruebas, guardados))) }
}

/** Diez dígitos son de México. Con otro país hay que escribir el signo + y la lada. */
export function telefono(x: string): string | null {
  const mas = x.trim().startsWith('+'), d = x.replace(/\D/g, '')
  if (d.length === 10 && !mas) return '+52' + d
  if (d.startsWith('521') && d.length === 13) return '+52' + d.slice(3)
  if (d.startsWith('52') && d.length === 12) return '+' + d
  return mas && !d.startsWith('52') && d.length >= 8 && d.length <= 15 ? '+' + d : null
}
export const sinAcentos = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const primerNombre = (x: string) => x.trim().split(/\s+/)[0] ?? ''
export const correoBien = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x) && x.length <= 120
export const METAS = ['Aprender la técnica', 'Mejorar mi condición', 'Soltar el estrés', 'Ponerme fuerte', 'Conocer gente']
export const FRENOS = ['El tiempo', 'La pena', 'Esto no es para mí', 'El dinero', 'Nada']
export const TALLAS = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
export const TALLAS_KIDS = ['4', '6', '8', '10', '12', '14']

/** Los planes. El precio y la liga de pago se pueden cambiar en Go High Level sin tocar la app. */
export interface Plan {
  clave: string; nombre: string; precio: string; detalle: string; kids: boolean
  /** Lo que se cobra cada vez y la inscripción, que va en el primer cobro. */
  monto: number; inscripcion: number
  /** Cuántos meses cubre cada cobro. */
  meses: number
  /** La app lo reconoce, pero no lo ofrece: se entra por invitación del estudio. */
  invitacion?: true
}
export const PLANES: readonly Plan[] = [
  { clave: 'elite', nombre: 'Élite', precio: '$17,999 al año', detalle: 'Pagas diez meses y entrenas doce. Incluye inscripción, guantes y playera.', kids: false, monto: 17999, inscripcion: 0, meses: 12 },
  { clave: 'fundador', nombre: 'Fundador', precio: '$1,799 al mes', detalle: 'Sin inscripción y con el mismo precio por doce meses. Se cobra solo. Incluye guantes.', kids: false, monto: 1799, inscripcion: 0, meses: 1 },
  { clave: 'comercial', nombre: 'Comercial', precio: '$2,798 hoy', detalle: 'Inscripción de $999 y tu primer mes. Después, $1,799 al mes. Se cobra solo. Incluye guantes.', kids: false, monto: 1799, inscripcion: 999, meses: 1 },
  { clave: '2x1', nombre: '2x1', precio: '$2,298 hoy', detalle: 'Por persona, si vienen dos. Inscripción de $999 y tu primer mes. Después, $1,299 al mes. Se cobra solo.', kids: false, monto: 1299, inscripcion: 999, meses: 1 },
  { clave: 'kids', nombre: 'Kids', precio: '$2,298 hoy', detalle: 'De lunes a jueves, 5:00 pm. Inscripción de $999 y su primer mes. Después, $1,299 al mes. Se cobra solo.', kids: true, monto: 1299, inscripcion: 999, meses: 1 },
  { clave: 'fighters', nombre: 'Fighters', precio: '$1,499 al mes', detalle: 'Para el equipo de pelea, por invitación. Se cobra solo.', kids: false, monto: 1499, inscripcion: 0, meses: 1, invitacion: true },
]
/** Qué se le devuelve al socio fundador que vino ocho veces en sus primeras cuatro semanas y no quiere seguir. Con `null` no se ofrece garantía. */
export const GARANTIA = 'tu primer mes' as string | null
export const VISITAS_GARANTIA = 8
export interface Garantia {
  /** Cuántas de sus ocho clases lleva y hasta qué día las puede juntar. */
  van: number; hasta: string
  /** Se pide antes de este día, que es cuando se cobra el segundo mes. */
  antes: string
  /** Ya vino ocho veces. */
  lista: boolean
}
/** La garantía de una persona, o nada si no le toca o ya pasó. A quien canceló a tiempo le dura una semana más, mientras llega su devolución. */
export function garantiaDe(x: { plan: string | null; desde: string | null; dias: readonly string[]; cancelo: string | null; hoy: string }): Garantia | null {
  if (!GARANTIA || x.plan !== 'Fundador' || !x.desde) return null
  const hasta = masDias(x.desde, 27), antes = masMeses(x.desde, 1), van = x.dias.filter((d) => d >= x.desde! && d <= hasta).length, lista = van >= VISITAS_GARANTIA
  const aTiempo = x.cancelo ? x.cancelo < antes && x.hoy <= masDias(antes, 7) : x.hoy < antes
  return x.hoy <= hasta || (lista && aTiempo) ? { van, hasta, antes, lista } : null
}
/** Reconoce el plan por el nombre que tenga en Go High Level y, si no dice, por lo que se cobró. Fundador y Comercial cobran lo mismo al mes: al fundador solo lo distingue el nombre. */
export function planDe(nombre: string | null | undefined, monto?: number): Plan | null {
  const n = sinAcentos(nombre ?? '')
  const clave = !n ? null : /\bkids?\b/.test(n) ? 'kids' : /\bfighters?\b/.test(n) ? 'fighters' : /\b2 ?x ?1\b/.test(n) ? '2x1' : /\bfundador/.test(n) ? 'fundador' : /\b(elite|anual|ano)\b/.test(n) ? 'elite' : /\b(comercial|mensual|mensualidad|mes)\b/.test(n) ? 'comercial' : null
  return PLANES.find((p) => p.clave === clave) ?? (monto ? PLANES.find((p) => p.clave !== 'fundador' && (p.monto === monto || p.monto + p.inscripcion === monto)) : undefined) ?? null
}
