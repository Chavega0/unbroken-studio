import { useBillingAccess, useSubscriptions, type BillingSubscription } from '@ghl/clientportal-elements/billing'
import { computed } from 'vue'

/**
 * Quién tiene plan. Go High Level lo dice con un código al correo de la persona, una vez por visita.
 * Todo lo que depende de esto pasa por aquí: si un día se usa otra señal, se cambia solo este archivo.
 */
export function usePlan() {
  const acceso = useBillingAccess()
  const suscripciones = useSubscriptions()
  const abierto = computed(() => acceso.unlocked.value)
  const cargando = computed(() => abierto.value && suscripciones.status.value === 'loading')
  const vigentes = computed(() => suscripciones.items.value.filter(s => s.state === 'active' || s.state === 'trialing'))
  const deKids = (s: BillingSubscription) => /\bkids?\b/i.test(s.name)
  /** ¿Tiene un plan vigente para estas clases? */
  const tiene = (kids: boolean) => vigentes.value.some(s => deKids(s) === kids)
  return { acceso, suscripciones, abierto, cargando, vigentes, tiene }
}
