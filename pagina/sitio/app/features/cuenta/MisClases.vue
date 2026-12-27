<script setup lang="ts">
  import { computed } from 'vue'

  import { APERTURA, BOTON, CLASES, HAY_FECHA } from '@/assets/estudio'
  import { mayus, textoDia, textoHora } from '@/assets/fechas'
  import { Button } from '@/design-system/primitives/button'

  import type { MiClase } from './citas'
  import Liberar from './Liberar.vue'

  const props = defineProps<{ proximas: readonly MiClase[]; clases: readonly MiClase[]; nueva: boolean; abre: (cita: MiClase['cita']) => void }>()
  const emit = defineEmits<{ cambio: [] }>()
  const pasadas = computed(() => props.clases.filter(c => c.estado === 'vino' || c.estado === 'paso').slice(-5).reverse())
  const falta = computed(() => pasadas.value.some(c => c.estado === 'paso'))
</script>

<template>
  <div>
    <ul v-if="proximas.length" class="border-border border-t">
      <li v-for="c in proximas" :key="c.id" class="border-border grid grid-cols-[1fr_auto] items-center gap-4 border-b py-4">
        <span><span class="font-heading block text-lg font-extrabold">{{ mayus(textoDia(c.fecha)) }}, {{ textoHora(c.hora) }}</span><span class="text-muted-foreground">{{ CLASES[c.tipo].nombre }}</span></span>
        <Liberar :clase="c" :abre="abre" @listo="emit('cambio')" />
      </li>
    </ul>
    <p v-else-if="!HAY_FECHA">{{ APERTURA }}. En cuanto se pueda apartar, aquí ves tus clases.</p>
    <p v-else>{{ nueva ? 'Tu primera clase es gratis. Elige tu día y tu hora.' : 'Todavía no apartas tu siguiente clase.' }}</p>
    <Button class="mt-6" as-child><NuxtLink :to="nueva && HAY_FECHA ? '/clase-de-prueba' : '/agenda'">{{ nueva && HAY_FECHA ? BOTON.prueba : BOTON.agenda }}</NuxtLink></Button>
    <template v-if="pasadas.length">
      <h3 class="mt-10 font-semibold">Tus últimas clases</h3>
      <ul class="mt-2">
        <li v-for="c in pasadas" :key="c.id" class="flex justify-between gap-4 py-1.5"><span>{{ mayus(textoDia(c.fecha)) }}, {{ textoHora(c.hora) }}</span><span class="text-muted-foreground tabular-nums">{{ c.estado === 'vino' ? '12 HITs' : 'Por registrar' }}</span></li>
      </ul>
      <p v-if="falta" class="text-muted-foreground mt-3 text-[0.9375rem]">Si viniste, pide en recepción que registren tu clase para sumar tus HITs.</p>
    </template>
  </div>
</template>
