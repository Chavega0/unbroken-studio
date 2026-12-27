import { useAppointmentCalendarRange, type AppointmentCalendarEventItem } from '@ghl/clientportal-elements/appointments'
import { useMember } from '@ghl/clientportal-elements/clientportal'
import { computed, ref, watch } from 'vue'

import { CORAZONES, HITS_POR_CLASE, PREMIOS, SEMANA, type TipoClase } from '@/assets/estudio'
import { claveDe, diaSemana, fechaDe, horaDe, hoy, lunesDe, masDias } from '@/assets/fechas'

/**
 * «paso»: la clase ya fue y nadie ha marcado si la persona llegó. Go High Level llama «completed» a
 * toda clase apartada que ya terminó, así que solo «showed» dice que vino.
 */
export type EstadoClase = 'apartada' | 'vino' | 'falto' | 'paso'
export interface MiClase {
  readonly id: string
  readonly clave: string
  readonly fecha: string
  readonly hora: string
  readonly inicia: Date
  readonly tipo: TipoClase
  readonly estado: EstadoClase
  readonly cita: AppointmentCalendarEventItem
}
/**
 * Cómo va una persona con sus clases.
 * libre: todavía puede apartar su clase de prueba. socio: ya viene seguido.
 */
export type Situacion = 'libre' | 'apartada' | 'tomada' | 'no_llego' | 'socio'

/** El estudio abre en enero de 2027: antes no hay clases que contar. */
const DESDE = '2027-01-01T06:00:00.000Z'
const DIA = 864e5

/** Una cita cuenta como clase si cae en el horario del estudio: una llamada o una junta no gastan la prueba. */
const tipoDe = (fecha: string, hora: string): TipoClase | null => SEMANA.find(c => c.dia === diaSemana(fecha) && c.hora === hora)?.tipo ?? null

function claseDe(cita: AppointmentCalendarEventItem): MiClase | null {
  if (cita.state === 'cancelled' || cita.state === 'invalid' || !cita.startAt) return null
  const inicia = new Date(cita.startAt)
  const fecha = fechaDe(inicia)
  const hora = horaDe(inicia)
  const tipo = tipoDe(fecha, hora)
  if (!tipo) return null
  const estado: EstadoClase =
    cita.state === 'showed' ? 'vino' : cita.state === 'noshow' ? 'falto' : cita.state === 'completed' || inicia.getTime() + 75 * 6e4 < Date.now() ? 'paso' : 'apartada'
  return { id: cita.id, clave: claveDe(fecha, hora), fecha, hora, inicia, tipo, estado, cita }
}

/** Las clases de quien entró a su cuenta: las que apartó y las que ya tomó. */
export function useCitas() {
  const { signedIn, status: sesion } = useMember()
  const { items, status, error, loadRange, refresh, openCancellation } = useAppointmentCalendarRange()
  const cargadas = ref(false)
  async function carga() {
    await loadRange(DESDE, new Date(Date.now() + 60 * DIA).toISOString())
    cargadas.value = true
  }
  watch(signedIn, entro => {
    cargadas.value = false
    if (entro) void carga()
  }, { immediate: true })

  const estado = computed(() => {
    if (sesion.value === 'loading') return 'cargando' as const
    if (!signedIn.value) return 'visita' as const
    if (status.value === 'error' && !items.value.length) return 'error' as const
    return cargadas.value ? ('listo' as const) : ('cargando' as const)
  })
  const clases = computed(() => {
    const por = new Map<string, MiClase>()
    for (const cita of items.value) {
      const c = claseDe(cita)
      // Si alguien quedó dos veces en la misma clase, cuenta una sola vez y gana la que dice que vino.
      if (c && (!por.has(c.clave) || c.estado === 'vino')) por.set(c.clave, c)
    }
    return [...por.values()].sort((a, b) => a.inicia.getTime() - b.inicia.getTime())
  })
  const proximas = computed(() => clases.value.filter(c => c.estado === 'apartada'))

  /** Kids lleva su propia cuenta: la prueba de un hijo no gasta la de su mamá o su papá. */
  const de = (kids: boolean) => clases.value.filter(c => (c.tipo === 'kids') === kids)
  function situacion(kids: boolean): Situacion {
    const suyas = de(kids)
    const ultima = suyas.at(-1)
    if (!ultima) return 'libre'
    if (suyas.length > 1 && ultima.inicia.getTime() > Date.now() - 35 * DIA) return 'socio'
    return ultima.estado === 'apartada' ? 'apartada' : ultima.estado === 'falto' ? 'no_llego' : 'tomada'
  }
  return { signedIn, estado, error, clases, proximas, de, situacion, carga, refresh, openCancellation }
}

/** Cada clase a la que vino suma 12 HITs y llena un corazón. Los corazones empiezan de cero cada lunes. */
export function avance(clases: readonly MiClase[], kids: boolean) {
  const vino = clases.filter(c => c.estado === 'vino')
  const lunes = lunesDe(hoy())
  const domingo = masDias(lunes, 6)
  const tope = kids ? CORAZONES.kids : CORAZONES.ubkn
  const total = vino.length * HITS_POR_CLASE
  const siguiente = PREMIOS.find(p => total < p.hits) ?? null
  return {
    total,
    tope,
    corazones: Math.min(tope, vino.filter(c => c.fecha >= lunes && c.fecha <= domingo).length),
    siguiente,
    faltan: siguiente ? siguiente.hits - total : 0,
    anterior: [...PREMIOS].reverse().find(p => total >= p.hits)?.hits ?? 0,
  }
}
