<script setup lang="ts">
  import { APERTURA, BOTON, ESTUDIO, whatsapp } from '@/assets/estudio'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  /** La primera clase mientras todavía no se pueden crear cuentas: cuándo abre y cómo llegar. No pide ningún dato. */
  withDefaults(defineProps<{ kids?: boolean }>(), { kids: false })
  const platica = whatsapp('Hola, quiero tomar mi primera clase en Unbroken Studio.')
</script>

<template>
  <div class="bg-card text-card-foreground rounded-xl p-5 sm:p-8">
    <Heading :level="2" class="text-2xl sm:text-3xl">{{ APERTURA }}</Heading>
    <Text class="mt-3 text-lg">En cuanto se pueda apartar, aquí eliges {{ kids ? 'su día y su hora' : 'tu día y tu hora' }}.</Text>
    <Text class="mt-3 text-lg">{{ kids ? 'Los' : 'Te' }} esperamos en {{ ESTUDIO.calle }}, {{ ESTUDIO.colonia }}.</Text>
    <div class="mt-6 grid gap-3">
      <Button v-if="platica" size="lg" as-child><a :href="platica" target="_blank" rel="noopener">Escribir por WhatsApp</a></Button>
      <Button :variant="platica ? 'outline' : 'default'" size="lg" as-child><a :href="ESTUDIO.mapa" target="_blank" rel="noopener">Cómo llegar</a></Button>
      <Button variant="outline" size="lg" as-child><NuxtLink to="/agenda">{{ BOTON.agenda }}</NuxtLink></Button>
    </div>
  </div>
</template>
