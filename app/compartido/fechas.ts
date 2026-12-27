// Fechas del calendario de la Ciudad de México. Una fecha es 'AAAA-MM-DD' y una hora es 'HH:MM'.
export const ZONA = 'America/Mexico_City'

const formato = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']
const dos = (n: number) => String(n).padStart(2, '0')

function local(d: Date) {
  const p: Record<string, string> = {}
  for (const x of formato.formatToParts(d)) p[x.type] = x.value
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` }
}
export const fechaDe = (d: Date | string) => local(new Date(d)).fecha
export const horaDe = (d: Date | string) => local(new Date(d)).hora

const utc = (fecha: string, hora = '00:00') => Date.parse(`${fecha}T${hora}:00Z`)

/** El momento exacto en que son esas horas en la Ciudad de México. */
export function instante(fecha: string, hora: string): Date {
  const meta = utc(fecha, hora)
  let t = meta + 6 * 3600e3
  const l = local(new Date(t))
  t += meta - utc(l.fecha, l.hora)
  return new Date(t)
}

export const masDias = (fecha: string, n: number) => new Date(utc(fecha) + n * 864e5).toISOString().slice(0, 10)
export const diasEntre = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 864e5)
export const diaDelMes = (fecha: string) => Number(fecha.slice(8, 10))

/** Suma meses y conserva el día de cobro: del 31 de enero pasa al 28 de febrero y regresa al 31 de marzo. */
export function masMeses(fecha: string, n: number, dia = diaDelMes(fecha)): string {
  const m = Number(fecha.slice(0, 4)) * 12 + Number(fecha.slice(5, 7)) - 1 + n
  const [a, mes] = [Math.floor(m / 12), (m % 12) + 1]
  const ultimo = new Date(Date.UTC(a, mes, 0)).getUTCDate()
  return `${a}-${dos(mes)}-${dos(Math.min(dia, ultimo))}`
}

/** 1 es lunes y 7 es domingo. */
export const diaSemana = (fecha: string) => ((new Date(utc(fecha)).getUTCDay() + 6) % 7) + 1

export const textoFecha = (f: string) => `${diaDelMes(f)} de ${MESES[Number(f.slice(5, 7)) - 1]}`
export const textoFechaAnio = (f: string) => `${textoFecha(f)} de ${f.slice(0, 4)}`
export const textoCorto = (f: string) => `${DIAS[diaSemana(f) - 1]!.slice(0, 3)} ${diaDelMes(f)} ${MESES[Number(f.slice(5, 7)) - 1]!.slice(0, 3)}`
export const textoDia = (f: string) => `${DIAS[diaSemana(f) - 1]} ${diaDelMes(f)}`
export const textoLargo = (f: string) => `${DIAS[diaSemana(f) - 1]} ${textoFecha(f)}`
export function textoHora(h: string) {
  const [a, b] = h.split(':').map(Number) as [number, number]
  return `${a % 12 || 12}:${dos(b)} ${a < 12 ? 'am' : 'pm'}`
}
export const pesos = (n: number) => '$' + n.toLocaleString('en-US')
