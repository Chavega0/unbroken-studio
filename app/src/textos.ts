// Frases que dependen de cómo va la persona.
import { DIAS, diasEntre, diaSemana, masDias, textoFecha, textoFechaAnio, textoHora } from '../compartido/fechas.ts'
import { clasesPara, lunesDe, primerNombre } from '../compartido/reglas.ts'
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
  if (n === 0) return { titulo: `${mayus(NUMEROS[p.tope]!)} corazones nuevos`, nota: dia ? `Con ${dia} llenas el primero.` : 'Cada clase suma 12 HITs y llena uno.' }
  if (n === 1) return { titulo: 'Llenaste el primero', nota: dia ? `Con ${dia} completas dos.` : 'Con una clase más completas dos.' }
  if (n === 2) return { titulo: 'Vas bien', nota: 'Ya llenaste dos corazones.' }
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
/** El aviso de pago, solo cuando hay algo que hacer o que saber. En la cuenta de un hijo se habla de él. */
export function textoPago(p: Panel, hoy: string): { titulo: string; nota: string; boton: string } | null {
  const e = p.estatus, n = p.persona.kid ? primerNombre(p.persona.nombre) : null, plan = n ? `El plan de ${n}` : 'Tu plan', mientras = n ? 'Mientras, entrena normal.' : 'Mientras, entrenas normal.', lugar = n ? 'su lugar' : 'tu lugar'
  if (e.clave === 'prueba') return { titulo: n ? 'Elige su plan' : 'Elige tu plan', nota: n ? `${n} ya tomó su primera clase. Con su plan aparta las que siguen.` : 'Ya tomaste tu primera clase. Con tu plan apartas las que siguen.', boton: 'Ver los planes' }
  if (e.clave === 'baja') return n ? { titulo: `Los HITs de ${n} siguen aquí`, nota: 'Puede regresar cuando quiera, sin pagar inscripción.', boton: 'Quiero que regrese' } : { titulo: 'Tus HITs te esperan', nota: 'Regresa cuando quieras, sin pagar inscripción.', boton: 'Quiero regresar' }
  if (e.termina) return { titulo: `${n ? `${n} entrena` : 'Entrenas'} hasta el ${fecha(e.termina, hoy)}`, nota: `${plan} ya no se vuelve a cobrar.`, boton: 'Ver el plan' }
  if (e.clave === 'pausa') return { titulo: n ? `${n} está en pausa` : 'Estás en pausa', nota: `${e.pausa ? `${n ? 'Regresa' : 'Regresas'} el ${textoFecha(e.pausa)}.` : `Escríbenos cuando ${n ? 'quiera' : 'quieras'} regresar.`} ${n ? 'Sus' : 'Tus'} HITs se conservan.`, boton: 'Ver el plan' }
  if (e.fallo) return { titulo: n ? `El pago de ${n} no pasó` : 'Tu pago no pasó', nota: e.entra ? `Tienes hasta el ${textoFecha(e.limite!)} para arreglarlo. ${mientras}` : `Era el ${textoFecha(e.proximo!)}. Arréglalo para apartar ${lugar}.`, boton: 'Arreglar el pago' }
  if (e.clave === 'vencido') return { titulo: `${plan} terminó el ${textoFecha(e.proximo!)}`, nota: `Págalo para apartar ${lugar}.`, boton: 'Pagar' }
  if (e.clave === 'pendiente') return { titulo: `${plan} terminó el ${textoFecha(e.proximo!)}`, nota: `Tienes hasta el ${textoFecha(e.limite!)} para pagar. ${mientras}`, boton: 'Pagar' }
  if (e.clave === 'por_vencer' && !e.automatico) return { titulo: `${plan} termina ${e.proximo === hoy ? 'hoy' : `el ${textoFecha(e.proximo!)}`}`, nota: `Págalo antes y no ${n ? 'pierde' : 'pierdes'} ${lugar}.`, boton: 'Pagar' }
  return null
}
/** Cómo empieza un mensaje de WhatsApp. Por un hijo escribe su mamá o su papá. */
export const saluda = (p: Panel) => (p.persona.kid ? `Hola, escribo por ${p.persona.nombre}.` : `Hola, soy ${p.persona.nombre}.`)
export const claseTexto = (r: { nombre: string; coach: string | null }) => r.nombre + (r.coach ? ` con ${r.coach}` : '')
export const fechaHora = (r: { fecha: string; hora: string }, hoy: string) => `${cuando(r.fecha, hoy)}, ${textoHora(r.hora)}`
