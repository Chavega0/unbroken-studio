<script setup lang="ts">
  import { computed } from 'vue'

  import { PREMIOS } from '@/assets/estudio'
  import Corazones from '@/design-system/molecules/Corazones.vue'

  import { avance, type MiClase } from './citas'

  /** Los corazones de la semana y los HITs de siempre. */
  const props = withDefaults(defineProps<{ clases: readonly MiClase[]; kids?: boolean; titulo?: string }>(), { kids: false, titulo: '' })
  const a = computed(() => avance(props.clases, props.kids))
  const parte = computed(() => (a.value.siguiente ? Math.round((100 * (a.value.total - a.value.anterior)) / (a.value.siguiente.hits - a.value.anterior)) : 100))
  const ultimo = PREMIOS[PREMIOS.length - 1]
</script>

<template>
  <div class="grid gap-10 sm:grid-cols-2 sm:gap-12">
    <div>
      <p v-if="titulo" class="mb-4 text-lg font-semibold">{{ titulo }}</p>
      <Corazones :llenos="a.corazones" :total="a.tope" sobre-negro />
      <p class="mt-4 text-lg">{{ a.corazones }} de {{ a.tope }} corazones esta semana</p>
      <p class="text-band-foreground/70 mt-1 text-[0.9375rem]">Cada clase suma 12 HITs y llena uno.</p>
    </div>
    <div>
      <p class="font-heading text-5xl leading-none font-extrabold tracking-tight tabular-nums">{{ a.total.toLocaleString('en-US') }}<span class="ml-2 text-xl">HITs</span></p>
      <div class="bg-band-foreground/25 mt-5 h-2 overflow-hidden rounded-full" role="img" :aria-label="a.siguiente ? `${a.total} de ${a.siguiente.hits} HITs` : `${a.total} HITs`">
        <div class="bg-band-foreground h-full rounded-full" :style="{ width: `${parte}%` }" />
      </div>
      <p class="mt-3">{{ a.siguiente ? `Te faltan ${a.faltan.toLocaleString('en-US')} para: ${a.siguiente.nombre}` : `Ya ganaste la ${ultimo?.nombre.toLowerCase()}` }}</p>
    </div>
  </div>
</template>
