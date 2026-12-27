/**
 * Personas de ejemplo para ver la página sin tocar la cuenta real. Quién es se elige con
 * localStorage.vista = '{"quien":"socio"}', o agregando ?vista=socio a la dirección.
 * quien: visita, nueva, apartada, tomada, no_llego, socio, porregistrar, kids, admin
 * modo: ventana (sin reserva dentro de la página), cerrado, falla, llena, lento
 */
import { computed, ref } from 'vue'

const leer = () => {
  try {
    const q = new URLSearchParams(location.search)
    if (q.has('vista')) localStorage.setItem('vista', JSON.stringify({ quien: q.get('vista'), modo: q.get('modo') ?? '' }))
    return JSON.parse(localStorage.getItem('vista') ?? '{}')
  } catch {
    return {}
  }
}
export const { quien = 'visita', modo = '', google = false } = leer()

export const espera = (ms = 250) => new Promise(r => setTimeout(r, modo === 'lento' ? 60000 : ms))
/** Un dato que tarda un poco en llegar, como en la vida real. */
export const alRato = (ms = 250) => {
  const listo = ref(false)
  void espera(ms).then(() => { listo.value = true })
  return listo
}

export const sesion = ref(quien === 'visita' ? null : { name: quien === 'kids' ? 'Nadia Ejemplo' : 'Sofía Ejemplo', email: 'sofia@ejemplo.mx', avatar: '', slug: 'sofia', title: '' })
export const entro = computed(() => sesion.value !== null)
export const telefono = ref('')

export const CALENDARIOS = [
  { id: 'cal-1', name: 'UBKN 12 · Mañanas', description: '', dias: [1, 2, 3, 4, 5], horas: ['07:00', '08:00'] },
  { id: 'cal-2', name: 'UBKN 12 · Tardes', description: '', dias: [1, 2, 3, 4, 5], horas: ['18:00', '19:00', '20:00'] },
  { id: 'cal-3', name: 'UBKN 12 · Sábado', description: '', dias: [6], horas: ['10:00'] },
  { id: 'cal-4', name: 'UBKN Kids', description: '', dias: [1, 2, 3, 4], horas: ['17:00'] },
  { id: 'cal-5', name: 'Running club', description: '', dias: [6], horas: ['08:00'] },
]
export const enHora = (fecha, hora) => `${fecha}T${hora}:00-06:00`

let folio = 0
export function cita(fecha, hora, state = 'confirmed') {
  const startAt = enHora(fecha, hora)
  const fin = new Date(new Date(startAt).getTime() + 3600e3).toISOString()
  // Igual que el portal: una clase apartada que ya terminó llega como «completed», aunque nadie haya marcado si vino.
  if (state === 'confirmed' && new Date(fin) < new Date()) state = 'completed'
  return {
    id: `cita-${++folio}`, title: 'Clase', state, startAt, endAt: fin, location: '', attendeeName: '', attendeeEmail: '', attendeePhone: '', guestNames: [],
    totalGuestsCount: 0, joinUrl: null, cancelUrl: 'about:blank#cancelar', rescheduleUrl: null, allDay: false,
    can: { join: false, cancel: state === 'confirmed', reschedule: false },
  }
}
const vino = (...clases) => clases.map(([f, h]) => cita(f, h, 'showed'))
const CITAS = {
  apartada: [cita('2027-01-05', '19:00')],
  tomada: vino(['2027-01-06', '19:00']),
  no_llego: [cita('2027-01-06', '19:00', 'noshow')],
  socio: [
    ...vino(['2027-01-04', '19:00'], ['2027-01-05', '19:00'], ['2027-01-07', '19:00'], ['2027-01-08', '19:00'], ['2027-01-09', '10:00'], ['2027-01-11', '19:00'],
      ['2027-01-12', '19:00'], ['2027-01-14', '19:00'], ['2027-01-16', '10:00'], ['2027-01-18', '19:00'], ['2027-01-19', '07:00']),
    cita('2027-01-13', '19:00', 'noshow'), cita('2027-01-20', '19:00'), cita('2027-01-22', '19:00'),
  ],
  porregistrar: [...vino(['2027-01-18', '19:00']), cita('2027-01-19', '19:00'), cita('2027-01-22', '19:00')],
  kids: [...vino(['2027-01-11', '17:00'], ['2027-01-12', '17:00'], ['2027-01-14', '17:00'], ['2027-01-18', '17:00']), cita('2027-01-20', '17:00')],
}
export const citas = ref(CITAS[quien] ?? [])
export const conPlan = ['socio', 'kids', 'admin'].includes(quien)
