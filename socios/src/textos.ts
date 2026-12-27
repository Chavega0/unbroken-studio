// Lo que la app le dice a cada persona según su estatus.
import { diasEntre, pesos, textoCorto, textoDia, textoFecha, textoFechaAnio, textoHora, textoLargo } from '../compartido/fechas.ts'
import { primerNombre, type Clave } from '../compartido/reglas.ts'
import type { Expediente } from '../compartido/servicio.ts'
import type { Forma, Rol } from '../compartido/tipos.ts'

export const mayuscula = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
export const cuantos = (n: number, uno: string, varios: string) => `${n.toLocaleString('en-US')} ${n === 1 ? uno : varios}`
export function diaRelativo(fecha: string, hoy: string) {
  const d = diasEntre(hoy, fecha)
  return d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : d === -1 ? 'Ayer' : mayuscula(textoLargo(fecha))
}
export const cuando = (k: { fecha: string; hora: string }, hoy: string) => `${diaRelativo(k.fecha, hoy)}, ${textoHora(k.hora)}`
/** Lo mismo, para ir a media frase. */
export const cuandoMin = (k: { fecha: string; hora: string }, hoy: string) => { const x = cuando(k, hoy); return x.charAt(0).toLowerCase() + x.slice(1) }
/** Con el año cuando no es el de hoy: el siguiente pago de un plan anual es hasta el próximo año. */
export const fechaCorta = (f: string, hoy: string) => (diasEntre(hoy, f) === 0 ? 'hoy' : diasEntre(hoy, f) === -1 ? 'ayer' : f.slice(0, 4) === hoy.slice(0, 4) ? textoCorto(f) : `${textoCorto(f).split(' ').slice(1).join(' ')} ${f.slice(0, 4)}`)

export const FORMAS: Record<Forma, string> = { tarjeta: 'Tarjeta', oxxo: 'OXXO', efectivo: 'Efectivo', transferencia: 'Transferencia' }
export const PUESTOS: Record<Rol, string> = { coach: 'Coach', recepcion: 'Recepción', direccion: 'Dirección' }
/** Clases que faltan para llegar a una meta. Cada clase suma doce HITs. */
export const clasesPara = (hits: number) => Math.ceil(hits / 12)

export type Va = 'clases' | 'planes' | 'pagar' | 'escribir' | 'reanudar' | 'seguir'
export interface Mensaje { clave: Clave; titulo: string; detalle: string; boton: { va: Va; texto: string } | null; pase: string; activo: boolean }
const MUESTRA = 'Muéstralo en recepción. Cambia cada 30 segundos.'

export function mensajeDe(p: Expediente, hoy: string): Mensaje {
  const e = p.estatus, monto = e.monto === null ? '' : pesos(e.monto), kid = p.persona.kid, n = primerNombre(p.persona.nombre)
  const m = (titulo: string, detalle: string, boton: Mensaje['boton'] = null, pase: string | null = null): Mensaje => ({ clave: e.clave, titulo, detalle, boton, pase: pase ?? MUESTRA, activo: pase === null })
  const hits = p.hits.total ? ` Conserva${kid ? '' : 's'} ${kid ? 'sus' : 'tus'} ${p.hits.total.toLocaleString('en-US')} HITs.` : ''
  if (e.clave === 'prueba') {
    const k = p.prueba.clase
    if (p.prueba.estado === 'apartada' && k) return m(kid ? `La clase de prueba de ${n}` : 'Tu clase de prueba', cuando(k, hoy))
    if (p.prueba.estado === 'tomada') return m(kid ? `${n} ya probó el sistema` : 'Ya probaste el sistema', `Inscríbe${kid ? ' a ' + n : 'te'} para reservar la siguiente clase.${hits}`, { va: 'planes', texto: 'Ver planes' }, 'Se activa al inscribirte.')
    if (p.prueba.estado === 'no_llego') return m('La clase de prueba ya pasó', 'Escríbenos para reactivarla o inscríbete.', { va: 'escribir', texto: 'Reactivar mi prueba' }, 'Se activa al reactivar tu prueba.')
    return m(kid ? `${n} tiene una clase de prueba` : 'Tienes una clase de prueba', 'Es gratis y hay una sola por persona. Elige un día en el que sí puedas venir.', { va: 'clases', texto: 'Elegir la clase' })
  }
  if (e.clave === 'baja') return m(kid ? `El plan de ${n} terminó` : 'Tu plan terminó', `Regresa cuando quieras, sin pagar inscripción.${hits}`, { va: 'planes', texto: 'Ver planes' }, 'Se activa al inscribirte.')
  if (e.termina) return m('Al corriente', `El plan está cancelado. ${kid ? n + ' entrena' : 'Entrenas'} hasta el ${textoFecha(e.termina)}.`, { va: 'seguir', texto: 'Continuar el plan' })
  if (e.clave === 'pausa') return m('En pausa', `${kid ? n + ' regresa' : 'Regresas'} el ${textoFecha(e.pausa!.hasta)}. Mientras tanto no se cobra.`, { va: 'reanudar', texto: 'Regresar hoy' }, 'Se activa al regresar.')
  if (e.clave === 'vencido') return m('Vencido', 'Paga y vuelves a entrar en ese momento.', { va: 'pagar', texto: `Pagar ${monto}` }, 'Se activa al pagar.')
  if (e.clave === 'pendiente') return m('Cobro pendiente', `${e.automatico ? 'Tu tarjeta no pasó.' : `Te tocó pagar el ${textoFecha(e.proximo!)}.`} Tienes hasta el ${textoFecha(e.limite!)}.`, { va: 'pagar', texto: `Pagar ${monto}` })
  if (p.plan?.meses === 12) return m('Al corriente', `Tu año cubre hasta el ${textoFechaAnio(e.proximo!)}.`)
  if (e.clave === 'por_vencer') return e.automatico
    ? m('Al corriente', `El ${textoDia(e.proximo!)} se cobran ${monto} a tu tarjeta.`)
    : m('Al corriente', `El ${textoDia(e.proximo!)} te toca pagar ${monto}.`, { va: 'pagar', texto: 'Pagar ahora' })
  return m('Al corriente', e.automatico ? `Próximo cobro: ${textoFecha(e.proximo!)}, ${monto}.` : `Pagado hasta el ${textoFecha(e.proximo!)}.`)
}
/** 55 1234 5678 en vez de +525512345678. */
export const telefonoLegible = (x: string) => x.replace(/^\+52(\d{2})(\d{4})(\d{4})$/, '$1 $2 $3')
/** Lo que falta para el siguiente premio, dicho en clases. En tercera persona cuando lo lee el equipo o su mamá o papá. */
export function faltaPara(p: Expediente, kid = p.persona.kid) {
  const s = p.hits.siguiente, le = kid ? 'Le' : 'Te', su = kid ? 'su' : 'tu'
  if (!s) return `${kid ? 'Llegó' : 'Llegaste'} a las tres metas.`
  const c = clasesPara(s.faltan)
  return p.hits.total === 0 ? `${mayuscula(su)} primera clase suma 12.` : `${c === 1 ? `${le} falta una clase` : `${le} faltan ${c} clases`} para ${su} ${s.premio === 'Reconocimiento con el grupo' ? 'reconocimiento' : s.premio.charAt(0).toLowerCase() + s.premio.slice(1)}.`
}
