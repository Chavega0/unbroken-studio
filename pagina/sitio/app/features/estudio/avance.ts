import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Cuánto lleva recorrido un elemento al pasar por la pantalla, de 0 a 1. Empieza cuando su centro cruza `desde` y termina en `hasta`,
 * contados desde arriba como parte de lo alto de la ventana. Con menos movimiento ya está completo.
 */
export function usaAvance(cual: Ref<HTMLElement | undefined>, desde = 0.95, hasta = 0.5) {
  const avance = ref(0)
  let cuadro = 0
  const mide = () => {
    cuadro = 0
    const e = cual.value
    if (!e) return
    const r = e.getBoundingClientRect()
    const centro = (r.top + r.height / 2) / window.innerHeight
    avance.value = Math.min(1, Math.max(0, (desde - centro) / (desde - hasta)))
  }
  const pide = () => { if (!cuadro) cuadro = requestAnimationFrame(mide) }
  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      avance.value = 1
      return
    }
    mide()
    window.addEventListener('scroll', pide, { passive: true })
    window.addEventListener('resize', pide)
  })
  onBeforeUnmount(() => {
    cancelAnimationFrame(cuadro)
    window.removeEventListener('scroll', pide)
    window.removeEventListener('resize', pide)
  })
  return avance
}
