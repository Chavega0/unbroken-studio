/** Fechas del calendario de la Ciudad de México. Una fecha es 'AAAA-MM-DD' y una hora es 'HH:MM'. */
import { ANTICIPACION, CERRADO, FUNDADOR, HAY_FECHA, PRIMER_DIA, SEMANA, type ClaseSemanal } from './estudio'

export const ZONA = 'America/Mexico_City'
const formato = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] as const
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'] as const

function local(d: Date) {
  const p: Record<string, string> = {}
  for (const x of formato.formatToParts(d)) p[x.type] = x.value
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` }
}
export const fechaDe = (d: Date | string) => local(new Date(d)).fecha
export const horaDe = (d: Date | string) => local(new Date(d)).hora
export const hoy = () => fechaDe(new Date())

const utc = (fecha: string, hora = '00:00') => Date.parse(`${fecha}T${hora}:00Z`)
/** El momento exacto en que son esas horas en la Ciudad de México. */
export function instante(fecha: string, hora: string): Date {
  const meta = utc(fecha, hora)
  const t = meta + 6 * 3600e3
  const l = local(new Date(t))
  return new Date(t + meta - utc(l.fecha, l.hora))
}
export const masDias = (fecha: string, n: number) => new Date(utc(fecha) + n * 864e5).toISOString().slice(0, 10)
/** 1 es lunes y 7 es domingo. */
export const diaSemana = (fecha: string) => ((new Date(utc(fecha)).getUTCDay() + 6) % 7) + 1
export const lunesDe = (fecha: string) => masDias(fecha, 1 - diaSemana(fecha))

const dia = (f: string) => DIAS[diaSemana(f) - 1] ?? ''
const mes = (f: string) => MESES[Number(f.slice(5, 7)) - 1] ?? ''
export const numero = (f: string) => Number(f.slice(8, 10))
export const mayus = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
export const textoFecha = (f: string) => `${numero(f)} de ${mes(f)}`
export const textoLargo = (f: string) => `${dia(f)} ${textoFecha(f)}`
export const textoDia = (f: string) => `${dia(f)} ${numero(f)}`
export const textoCorto = (f: string) => dia(f).slice(0, 3)
export function textoHora(h: string) {
  const [a = 0, b = 0] = h.split(':').map(Number)
  return `${a % 12 || 12}:${String(b).padStart(2, '0')}\u00A0${a < 12 ? 'am' : 'pm'}`
}

/** Una clase con fecha: la del horario semanal, en un día del calendario. */
export interface ClaseConFecha extends ClaseSemanal {
  /** 'AAAA-MM-DDTHH:MM': así viaja en la dirección de la página. */
  readonly id: string
  readonly fecha: string
  readonly inicia: Date
}
export const claveDe = (fecha: string, hora: string) => `${fecha}T${hora}`
/** El primer día que se puede apartar: hoy, o el de apertura si todavía no llega. */
export const desdeCuando = () => (PRIMER_DIA && hoy() < PRIMER_DIA ? PRIMER_DIA : hoy())
/** Las clases que se pueden apartar: las de los próximos siete días que todavía no empiezan. Sin fecha de apertura no hay ninguna. */
export function proximas(ahora = new Date()): ClaseConFecha[] {
  if (!HAY_FECHA) return []
  const desde = desdeCuando()
  return Array.from({ length: ANTICIPACION }, (_, i) => masDias(desde, i))
    .filter(f => !CERRADO.includes(f))
    .flatMap(fecha => SEMANA.filter(c => c.dia === diaSemana(fecha)).map(c => ({ ...c, id: claveDe(fecha, c.hora), fecha, inicia: instante(fecha, c.hora) })))
    .filter(c => c.inicia > ahora)
}

/** Diez dígitos son de México. Con otro país hay que escribir el signo + y la lada. */
export function telefono(x: string): string | null {
  const mas = x.trim().startsWith('+')
  const d = x.replace(/\D/g, '')
  if (d.length === 10 && !mas) return `+52${d}`
  if (d.startsWith('521') && d.length === 13) return `+52${d.slice(3)}`
  if (d.startsWith('52') && d.length === 12) return `+${d}`
  return mas && !d.startsWith('52') && d.length >= 8 && d.length <= 15 ? `+${d}` : null
}
export const primerNombre = (x: string) => x.trim().split(/\s+/)[0] ?? ''

/** El lugar de socio fundador se ofrece hasta su fecha o hasta que se acaben los lugares. */
export const hayFundador = () => !FUNDADOR.agotado && hoy() <= FUNDADOR.hasta
