<script setup lang="ts">
  import { computed } from 'vue'

  import { CLASES, ESTUDIO } from '@/assets/estudio'
  import { mayus, textoHora, textoLargo } from '@/assets/fechas'
  import Heading from '@/design-system/atoms/Heading.vue'
  import { Button } from '@/design-system/primitives/button'

  import type { MiClase } from './citas'
  import Liberar from './Liberar.vue'

  /** La clase de prueba ya apartada: cuándo, dónde y qué llevar. */
  const props = defineProps<{ clase: MiClase; kids: boolean; abre: (cita: MiClase['cita']) => void }>()
  const emit = defineEmits<{ libre: [] }>()

  const compacta = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const calendario = computed(() => {
    const u = new URL('https://calendar.google.com/calendar/render')
    u.searchParams.set('action', 'TEMPLATE')
    u.searchParams.set('text', `${CLASES[props.clase.tipo].nombre} en ${ESTUDIO.nombre}`)
    u.searchParams.set('dates', `${compacta(props.clase.inicia)}/${compacta(new Date(props.clase.inicia.getTime() + 3600e3))}`)
    u.searchParams.set('location', `${ESTUDIO.calle}, ${ESTUDIO.colonia}, ${ESTUDIO.ciudad}`)
    return u.href
  })
</script>

<template>
  <div role="status">
    <p>{{ kids ? 'Su lugar está apartado' : 'Tu lugar está apartado' }}</p>
    <Heading :level="2" class="mt-1">{{ mayus(textoLargo(clase.fecha)) }}, {{ textoHora(clase.hora) }}</Heading>
    <p v-if="kids" class="mt-5 leading-relaxed"><strong class="font-semibold">Lleguen diez minutos antes.</strong> Le prestamos guantes. Trae ropa cómoda y agua.</p>
    <p v-else class="mt-5 leading-relaxed"><strong class="font-semibold">Llega diez minutos antes.</strong> Platicamos tu meta y te prestamos guantes. Trae ropa cómoda y agua.</p>
    <p class="mt-4 leading-relaxed">{{ ESTUDIO.calle }}, {{ ESTUDIO.colonia }}.</p>
    <div class="mt-7 flex flex-wrap gap-3">
      <Button as-child><a :href="ESTUDIO.mapa" target="_blank" rel="noopener">Cómo llegar</a></Button>
      <Button variant="outline" as-child><a :href="calendario" target="_blank" rel="noopener">Guardar en mi calendario</a></Button>
    </div>
    <div class="mt-3"><Liberar :clase="clase" prueba :abre="abre" @listo="emit('libre')">Cambiar o cancelar</Liberar></div>
  </div>
</template>
