// Frases que dependen de cómo va la persona.
import { DIAS, diasEntre, diaSemana, masDias, textoFecha, textoFechaAnio, textoHora } from '../compartido/fechas.ts'
import { clasesPara, lunesDe } from '../compartido/reglas.ts'
import type { Panel } from '../compartido/tipos.ts'

export const mayus = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
export const junta = (l: readonly string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l.at(-1)}`)
export const plural = (n: number, uno: string, varios: string) => `${n.toLocaleString('en-US')} ${n === 1 ? uno : varios}`
/** «Hoy», «Mañana» o «Miércoles 10». */
export const cuando = (fecha: string, hoy: string) => (fecha === hoy ? 'Hoy' : fecha === masDias(hoy, 1) ? 'Mañana' : mayus(`${DIAS[diaSemana(fecha) - 1]} ${Number(fecha.slice(8))}`))
/** «hoy», «mañana» o «el miércoles 10». */
export const elDia = (fecha: string, hoy: string) => { const c = cuando(fecha, hoy).toLowerCase(); return c === 'hoy' || c === 'mañana' ? c : 'el ' + c }
/** Con año cuando falta o pasó mucho, para que no se confunda. */
export const fecha = (f: string, hoy: string) => (Math.abs(diasEntre(hoy, f)) > 300 ? textoFechaAnio(f) : textoFecha(f))
export const diaDe = (fecha: string) => DIAS[diaSemana(fecha) - 1]!
export const nombreDias = (d: readonly number[]) => junta(d.map((n) => DIAS[n - 1]!))
const NUMEROS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco']

/** Todavía no toma su primera clase: lo único importante es apartarla. */
export const nueva = (p: Panel) => p.estatus.clave === 'prueba' && p.prueba !== 'tomada'

/** Lo que dice la tarjeta de corazones. */
export function textoCorazones(p: Panel, hoy: string): { titulo: string; nota: string } {
  const n = p.semanas[0]?.corazones ?? 0, fin = masDias(lunesDe(hoy), 6), otra = p.reservas.find((r) => r.fecha > hoy && r.fecha <= fin) ?? p.reservas.find((r) => r.fecha === hoy), dia = otra ? (otra.fecha === hoy ? 'la clase de hoy' : `el ${diaDe(otra.fecha)}`) : null
  if (n >= p.tope) return { titulo: 'Semana inquebrantable', nota: `Llenaste los ${NUMEROS[p.tope]}.` }
  if (n === 0) return { titulo: `${mayus(NUMEROS[p.tope]!)} corazones nuevos`, nota: dia ? `Con ${dia} llenas el primero.` : 'Cada día que entrenas llenas uno.' }
  if (n === 1) return { titulo: 'Llenaste el primero', nota: dia ? `Con ${dia} completas tus dos días.` : 'Con una clase más completas tus dos días.' }
  if (n === 2) return { titulo: 'Vas bien', nota: 'Ya completaste tus dos días.' }
  const faltan = p.tope - n
  return { titulo: `Llevas ${NUMEROS[n]}`, nota: `Te ${faltan === 1 ? 'falta uno' : `faltan ${NUMEROS[faltan]}`} para tu semana inquebrantable.` }
}
export const tuPremio = (nombre: string) => `tu ${nombre.charAt(0).toLowerCase()}${nombre.slice(1)}`
/** Lo que dice la tarjeta de HITs. */
export function textoHits(p: Panel): { fuerte: string | null; nota: string } {
  const listo = p.premios.filter((x) => x.estado === 'recoger').at(-1), s = p.hits.siguiente
  if (listo) return listo.cosa === 'reconocimiento' ? { fuerte: 'Ganaste tu reconocimiento.', nota: 'Te lo damos frente al grupo.' } : { fuerte: `Ganaste ${tuPremio(listo.nombre)}.`, nota: 'Recógela en recepción.' }
  if (!s) return { fuerte: null, nota: 'Ya ganaste los tres. Lo que sigue es tuyo.' }
  const n = clasesPara(s.faltan)
  return { fuerte: null, nota: n === 1 ? `En tu próxima clase ganas ${tuPremio(s.nombre)}.` : `Te faltan ${n} clases para ${tuPremio(s.nombre)}.` }
}
/** El aviso de pago, solo cuando hay algo que hacer o que saber. */
export function textoPago(p: Panel, hoy: string): { titulo: string; nota: string; boton: string | null } | null {
  const e = p.estatus
  if (e.clave === 'prueba') return { titulo: 'Elige tu plan', nota: 'Ya tomaste tu primera clase. Con tu plan apartas las que siguen.', boton: 'Ver los planes' }
  if (e.termina) return e.entra ? { titulo: `Entrenas hasta el ${fecha(e.termina, hoy)}`, nota: 'Tu plan ya no se vuelve a cobrar.', boton: 'Ver mi plan' } : { titulo: 'Tus HITs te esperan', nota: 'Elige tu plan y regresa cuando quieras. No pagas inscripción.', boton: 'Elegir mi plan' }
  if (e.clave === 'pausa') return { titulo: 'Estás en pausa', nota: `Regresas el ${textoFecha(e.pausa!)}.`, boton: null }
  if (e.clave === 'baja') return { titulo: 'Tus HITs te esperan', nota: 'Elige tu plan y regresa cuando quieras. No pagas inscripción.', boton: 'Elegir mi plan' }
  if (e.clave === 'vencido') return { titulo: 'Tu pago está pendiente', nota: `Era el ${textoFecha(e.proximo!)}. Ponte al corriente para apartar tu lugar.`, boton: 'Pagar' }
  if (e.clave === 'pendiente') return { titulo: 'Tu pago está pendiente', nota: `Tienes hasta el ${textoFecha(e.limite!)}. Mientras, entrenas normal.`, boton: 'Pagar' }
  if (e.clave === 'por_vencer' && !e.automatico) return { titulo: `Tu plan se renueva el ${textoFecha(e.proximo!)}`, nota: 'Págalo antes y no pierdes tu lugar.', boton: 'Pagar' }
  return null
}
export const claseTexto = (r: { nombre: string; coach: string | null }) => r.nombre + (r.coach ? ` con ${r.coach}` : '')
export const fechaHora = (r: { fecha: string; hora: string }, hoy: string) => `${cuando(r.fecha, hoy)}, ${textoHora(r.hora)}`
