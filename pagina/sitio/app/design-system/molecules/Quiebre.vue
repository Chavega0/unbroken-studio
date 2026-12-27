<script setup lang="ts">
  import { nextTick, ref, watch } from 'vue'

  /** Un texto que se parte con cada golpe y se vuelve a unir. La grieta cambia cada vez. */
  const props = defineProps<{ golpes: number }>()
  const arriba = ref<HTMLElement>()
  const abajo = ref<HTMLElement>()
  const roto = ref(false)
  const PASOS = [0, 9, 22, 31, 44, 58, 67, 81, 92, 100] as const
  let vez = 0

  watch(() => props.golpes, async () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const esta = ++vez
    roto.value = true
    await nextTick()
    const a = arriba.value
    const b = abajo.value
    if (!a || !b) return
    const izquierda = 34 + Math.random() * 32
    const derecha = 34 + Math.random() * 32
    const grieta = PASOS.map((x, i) => {
      const y = izquierda + ((derecha - izquierda) * x) / 100 + (i % 2 ? 1 : -1) * (1 + Math.random() * 3.5)
      return `${x === 0 ? -6 : x === 100 ? 106 : x}% ${y.toFixed(1)}%`
    })
    a.style.clipPath = `polygon(-6% -14%, 106% -14%, ${[...grieta].reverse().join(', ')})`
    b.style.clipPath = `polygon(${grieta.join(', ')}, 106% 114%, -6% 114%)`
    const s = Math.random() < 0.5 ? 1 : -1
    const va = { duration: 560, easing: 'cubic-bezier(0.2, 0.9, 0.25, 1)' }
    const abre = (signo: number) => [
      { transform: 'none' },
      { transform: `translate(${signo * s * 1.9}%, ${signo * 0.06}em) rotate(${signo * s * 0.5}deg)`, offset: 0.12 },
      { transform: `translate(${signo * s * 1.6}%, ${signo * 0.05}em) rotate(${signo * s * 0.4}deg)`, offset: 0.4 },
      { transform: 'none' },
    ]
    b.animate(abre(1), va)
    await a.animate(abre(-1), va).finished.catch(() => undefined)
    if (esta !== vez) return
    a.style.clipPath = ''
    roto.value = false
  })
</script>

<template>
  <span class="relative block">
    <span ref="arriba" class="block"><slot /></span>
    <span v-if="roto" ref="abajo" class="absolute inset-0 block" aria-hidden="true"><slot /></span>
  </span>
</template>
