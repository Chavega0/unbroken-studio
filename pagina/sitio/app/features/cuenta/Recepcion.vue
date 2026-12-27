<script setup lang="ts">
  import { APERTURA, ESTUDIO, HAY_FECHA, whatsapp } from '@/assets/estudio'
  import { Button } from '@/design-system/primitives/button'

  /** Cuando algo se resuelve con una persona: por WhatsApp si ya hay número, si no por correo y, si tampoco hay, en recepción. */
  const props = withDefaults(defineProps<{ mensaje: string; variante?: 'default' | 'outline' }>(), { variante: 'default' })
  const liga = whatsapp(props.mensaje)
</script>

<template>
  <Button v-if="liga" :variant="variante" as-child><a :href="liga" target="_blank" rel="noopener">Escribir por WhatsApp</a></Button>
  <Button v-else-if="ESTUDIO.correo" :variant="variante" as-child><a :href="`mailto:${ESTUDIO.correo}?body=${encodeURIComponent(mensaje)}`">Escribir un correo</a></Button>
  <p v-else class="leading-relaxed">
    {{ HAY_FECHA ? 'Pasa a recepción y lo vemos contigo' : `${APERTURA} y te atendemos en recepción` }}: {{ ESTUDIO.calle }}, {{ ESTUDIO.colonia }}.
    <a :href="ESTUDIO.mapa" target="_blank" rel="noopener" class="font-semibold underline underline-offset-4">Cómo llegar</a>
  </p>
</template>
