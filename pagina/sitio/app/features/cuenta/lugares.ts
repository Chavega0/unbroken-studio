import { useAppointmentCalendars, useAppointmentSlots, useBookAppointment, useCancelAppointment } from '@ghl/clientportal-elements/appointments'
import { computed } from 'vue'

import { ANTICIPACION, SEMANA, type TipoClase } from '@/assets/estudio'
import { claveDe, desdeCuando, fechaDe, horaDe, instante, masDias, proximas, ZONA, type ClaseConFecha } from '@/assets/fechas'

import type { MiClase } from './citas'

export interface Lugar {
  readonly clase: ClaseConFecha
  readonly libre: boolean
  readonly calendario: string
  /** La hora como la entrega Go High Level: se regresa igual al apartar. */
  readonly hora: string
}
/** ventana: la reserva dentro de la página está apagada y se usa la ventana de Go High Level. */
export type EstadoLugares = 'cargando' | 'listo' | 'ventana' | 'cerrado' | 'error'

const igual = (a: string, b: string) => a.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase() === b.normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase()

/** Los lugares libres de los próximos días, para quien entró a su cuenta. */
export function useLugares(tipos: readonly TipoClase[]) {
  const { items: calendarios, status: estadoCalendarios, refresh: recargaCalendarios, openBooking } = useAppointmentCalendars()
  const { book } = useBookAppointment()
  const suyas = proximas().filter(c => tipos.includes(c.tipo))
  const desde = instante(desdeCuando(), '00:00').getTime()
  const rango = { from: Math.max(desde, Date.now()), to: instante(masDias(desdeCuando(), ANTICIPACION), '00:00').getTime(), timezone: ZONA }

  // Un grupo por calendario. Se reconocen por su nombre.
  const grupos = [...new Set(SEMANA.filter(c => tipos.includes(c.tipo)).map(c => c.calendario))].map(nombre => {
    const id = computed(() => calendarios.value.find(c => igual(c.name, nombre))?.id ?? '')
    return { nombre, id, libres: useAppointmentSlots(id, rango) }
  })
  const vivos = computed(() => grupos.filter(g => g.id.value))

  const estado = computed<EstadoLugares>(() => {
    if (estadoCalendarios.value === 'loading') return 'cargando'
    if (estadoCalendarios.value === 'error') return 'error'
    if (!vivos.value.length) return 'cerrado'
    const suyos = vivos.value.map(g => g.libres.status.value)
    if (suyos.includes('loading')) return 'cargando'
    if (suyos.includes('unavailable')) return 'ventana'
    if (suyos.every(s => s === 'error')) return vivos.value.every(g => g.libres.error.value?.code === 'ACCESS_REQUIRED') ? 'cerrado' : 'error'
    return 'listo'
  })
  const lugares = computed<Lugar[]>(() => {
    const por = new Map<string, string>()
    for (const g of vivos.value) for (const d of g.libres.days.value) for (const s of d.slots) por.set(`${g.nombre} ${claveDe(fechaDe(s), horaDe(s))}`, s)
    return suyas.map(clase => {
      const hora = por.get(`${clase.calendario} ${clase.id}`) ?? ''
      return { clase, hora, libre: estado.value === 'ventana' || hora !== '', calendario: grupos.find(g => g.nombre === clase.calendario)?.id.value ?? '' }
    })
  })
  function recarga() {
    recargaCalendarios()
    for (const g of vivos.value) g.libres.refresh()
  }
  const aparta = (l: Lugar, notas = '') => book(l.calendario, l.hora, notas ? { notes: notas } : undefined)
  return { estado, lugares, suyas, recarga, aparta, abreVentana: openBooking }
}

const codigoDe = (e: unknown) => (typeof e === 'object' && e !== null && 'code' in e ? String(e.code) : '')
/** Qué pasó, en palabras de aquí. */
export function porQueNo(e: unknown): string {
  const codigo = codigoDe(e)
  if (codigo === 'ACCESS_REQUIRED') return 'Tu cuenta todavía no puede apartar esta clase. Pasa a recepción y lo vemos contigo.'
  if (codigo === 'IN_PROGRESS') return 'Tu lugar se está guardando. Espera unos segundos y revisa tus clases.'
  return 'No se pudo apartar. Vuelve a intentar o elige otra hora.'
}

/** Libera un lugar. Si la página no puede hacerlo sola, abre la ventana de Go High Level. */
export function useCancelar(abre: (cita: MiClase['cita']) => void) {
  const { cancel, status } = useCancelAppointment()
  const cancelando = computed(() => status.value === 'pending')
  async function cancela(c: MiClase): Promise<'listo' | 'ventana'> {
    try {
      await cancel(c.id)
      return 'listo'
    } catch (e) {
      if (codigoDe(e) !== 'UNAVAILABLE' || !c.cita.can.cancel) throw e
      abre(c.cita)
      return 'ventana'
    }
  }
  return { cancela, cancelando }
}
