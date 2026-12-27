// Las reglas del estudio que no dependen de dónde se guardan los datos.
import { diaDelMes, masDias } from './fechas.ts'
import type { Ajustes, Cosa, Membresia, Plan } from './tipos.ts'

export type Clave = 'prueba' | 'corriente' | 'por_vencer' | 'pendiente' | 'vencido' | 'pausa' | 'baja'
export const NOMBRES: Record<Clave, string> = {
  prueba: 'De prueba', corriente: 'Al corriente', por_vencer: 'Por vencer', pendiente: 'Cobro pendiente', vencido: 'Vencido', pausa: 'En pausa', baja: 'Baja',
}
export interface Estatus {
  clave: Clave
  entra: boolean                                  // ¿puede entrar hoy a clase?
  proximo: string | null                          // fecha del próximo cobro
  limite: string | null                           // último día para pagar sin perder la entrada
  monto: number | null
  automatico: boolean                             // la tarjeta se cobra sola
  termina: string | null                          // si ya canceló, hasta cuándo entrena
  pausa: { desde: string; hasta: string } | null
}

/** El estatus sale siempre de las fechas. No se guarda, así nunca queda atrasado. */
export function estatusDe(m: Membresia | null, hoy: string, a: Pick<Ajustes, 'dias_aviso' | 'dias_margen'>): Estatus {
  if (!m) return { clave: 'prueba', entra: false, proximo: null, limite: null, monto: null, automatico: false, termina: null, pausa: null }
  const base = {
    proximo: m.pagado_hasta, limite: masDias(m.pagado_hasta, a.dias_margen), monto: m.precio,
    automatico: Boolean(m.stripe_subscription_id), termina: null, pausa: null,
  }
  if (m.cancelada) {
    const sigue = hoy < m.pagado_hasta
    return { ...base, clave: sigue ? 'corriente' : 'baja', entra: sigue, termina: m.pagado_hasta }
  }
  if (m.pausa_desde && m.pausa_hasta && hoy >= m.pausa_desde && hoy < m.pausa_hasta)
    return { ...base, clave: 'pausa', entra: false, pausa: { desde: m.pausa_desde, hasta: m.pausa_hasta } }
  if (hoy < masDias(m.pagado_hasta, -a.dias_aviso)) return { ...base, clave: 'corriente', entra: true }
  if (hoy <= m.pagado_hasta && !m.cobro_fallido) return { ...base, clave: 'por_vencer', entra: true }
  if (hoy <= base.limite) return { ...base, clave: 'pendiente', entra: true }
  return { ...base, clave: 'vencido', entra: false }
}

export const COSAS: Record<Cosa, string> = {
  guantes: 'Guantes', playera_ubkn: 'Playera UBKN', reconocimiento: 'Reconocimiento con el grupo', playera_negra: 'Playera negra sobre negro',
}
export const METAS: readonly { hits: number; cosa: Cosa }[] = [
  { hits: 100, cosa: 'playera_ubkn' }, { hits: 500, cosa: 'reconocimiento' }, { hits: 1000, cosa: 'playera_negra' },
]
/** La siguiente meta y desde dónde se cuenta la barra. */
export function avance(hits: number) {
  const sig = METAS.find((x) => hits < x.hits)
  const antes = METAS.filter((x) => hits >= x.hits).at(-1)
  return { total: hits, desde: antes?.hits ?? 0, siguiente: sig ? { hits: sig.hits, premio: COSAS[sig.cosa], faltan: sig.hits - hits } : null }
}
export const metasCruzadas = (antes: number, despues: number) => METAS.filter((x) => antes < x.hits && despues >= x.hits)

/** Lugares: cada clase guarda algunos para quien viene a probar. */
export function lugares(cupo: number | null, socios: number, pruebas: number, guardados: number) {
  if (cupo === null) return { socio: Infinity, prueba: Infinity }
  const libres = Math.max(0, cupo - socios - pruebas)
  return { prueba: libres, socio: Math.max(0, Math.min(libres, cupo - socios - Math.max(pruebas, guardados))) }
}

/** Lo que cuesta entrar hoy. Quien regresa no paga inscripción otra vez. */
export function precioDe(p: Plan, a: Ajustes, hoy: string, fundadores: number, regresa: boolean) {
  const fundador = p.precio_fundador !== null && !regresa && hoy <= a.fundador_hasta && fundadores < a.lugares_fundador
  const precio = fundador ? p.precio_fundador! : p.precio
  const inscripcion = !p.con_inscripcion || regresa ? 0 : fundador ? a.inscripcion_fundador : a.inscripcion
  return { fundador, precio, inscripcion, total: precio + inscripcion }
}

export const diaDeCobro = diaDelMes

/** Diez dígitos son de México. Con otro país hay que escribir el signo + y la lada. */
export function telefono(x: string): string | null {
  const mas = x.trim().startsWith('+'), d = x.replace(/\D/g, '')
  if (d.length === 10 && !mas) return '+52' + d
  if (d.startsWith('521') && d.length === 13) return '+52' + d.slice(3)
  if (d.startsWith('52') && d.length === 12) return '+' + d
  return mas && !d.startsWith('52') && d.length >= 8 && d.length <= 15 ? '+' + d : null
}
export const sinAcentos = (x: string) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
export const primerNombre = (x: string) => x.trim().split(/\s+/)[0]!
export const OBJETIVOS = ['Soltar el estrés', 'Ponerme fuerte', 'Mejorar mi condición', 'Aprender la técnica', 'Conocer gente']
export const TALLAS = ['4', '6', '8', '10', '12', '14', 'XS', 'S', 'M', 'L', 'XL', 'XXL']
