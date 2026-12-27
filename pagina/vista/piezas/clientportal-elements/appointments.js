import { computed, ref, toValue, watch } from 'vue'

import { CALENDARIOS, alRato, cita, citas, enHora, entro, espera, modo } from './ejemplo.js'

const nada = computed(() => null)
const zona = computed(() => 'America/Mexico_City')
const abre = que => window.dispatchEvent(new CustomEvent('vista-abre', { detail: que }))

export function useAppointmentCalendars() {
  const listo = alRato()
  return {
    items: computed(() => (entro.value && listo.value && modo !== 'cerrado' ? CALENDARIOS : [])),
    status: computed(() => (!listo.value ? 'loading' : !entro.value || modo === 'cerrado' ? 'empty' : 'ready')),
    error: nada, refresh() {}, openBooking: c => abre(`reserva ${c.id}`),
  }
}
export function useAppointmentSlots(id, rango) {
  const listo = ref(false)
  watch(() => toValue(id), async () => { listo.value = false; await espera(200); listo.value = true }, { immediate: true })
  const days = computed(() => {
    const c = CALENDARIOS.find(x => x.id === toValue(id))
    const { from, to } = toValue(rango)
    if (!c || !entro.value || modo === 'ventana') return []
    const dias = []
    for (let t = Number(from); t < Number(to); t += 864e5) {
      const date = new Date(t - 6 * 3600e3).toISOString().slice(0, 10)
      const dia = ((new Date(`${date}T00:00Z`).getUTCDay() + 6) % 7) + 1
      if (!c.dias.includes(dia)) continue
      const slots = c.horas.filter(h => modo !== 'llena' && !(dia === 2 && h === '19:00') && new Date(enHora(date, h)) > new Date()).map(h => enHora(date, h))
      dias.push({ date, slots })
    }
    return dias
  })
  return { days, status: computed(() => (!entro.value ? 'error' : !listo.value ? 'loading' : modo === 'ventana' ? 'unavailable' : days.value.length ? 'ready' : 'empty')), error: computed(() => (entro.value ? null : { code: 'ACCESS_REQUIRED', message: '' })), timezone: zona, refresh() {} }
}
const falla = code => Object.assign(new Error('Something went wrong'), { code })
export function useBookAppointment() {
  const status = ref('idle')
  return { status: computed(() => status.value), error: nada, async book(calendarId, startTime, options) {
    status.value = 'pending'
    await espera()
    if (modo === 'falla') { status.value = 'error'; throw falla('FAILED') }
    window.__reserva = { calendarId, startTime, options }
    citas.value = [...citas.value, cita(startTime.slice(0, 10), startTime.slice(11, 16))]
    status.value = 'success'
    return { appointmentId: 'x', calendarId, startTime, endTime: startTime, status: 'confirmed' }
  } }
}
export function useCancelAppointment() {
  const status = ref('idle')
  return { status: computed(() => status.value), error: nada, async cancel(id) {
    status.value = 'pending'
    await espera()
    if (modo === 'ventana') { status.value = 'unavailable'; throw falla('UNAVAILABLE') }
    citas.value = citas.value.map(c => (c.id === id ? { ...c, state: 'cancelled' } : c))
    status.value = 'success'
    return { appointmentId: id, status: 'cancelled' }
  } }
}
export function useAppointmentCalendarRange() {
  const rango = ref(null)
  const status = ref('loading')
  const items = computed(() => (rango.value ? citas.value.filter(c => new Date(c.startAt) >= new Date(rango.value[0]) && new Date(c.startAt) < new Date(rango.value[1])) : []))
  async function loadRange(a, b) {
    status.value = 'loading'
    await espera(300)
    if (modo === 'error') { status.value = 'error'; return [] }
    rango.value = [a, b]
    status.value = items.value.length ? 'ready' : 'empty'
    return items.value
  }
  return {
    items, status: computed(() => status.value), error: computed(() => (status.value === 'error' ? 'Something went wrong' : null)), timezone: zona, rangeStartAt: nada, rangeEndAt: nada,
    loadRange, refresh: async () => (rango.value ? loadRange(...rango.value) : []), openJoin() {}, openCancellation: c => abre(`cancela ${c.id}`), openReschedule() {},
  }
}
