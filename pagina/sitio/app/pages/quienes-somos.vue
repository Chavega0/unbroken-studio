<script setup lang="ts">
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Sistema from '@/features/estudio/Sistema.vue'

  pagina({
    titulo: 'Quiénes somos | Unbroken Studio',
    descripcion: 'Un estudio de box, muay thai, kickboxing y acondicionamiento en Coyoacán, avalado por peleadores profesionales. Conoce el sistema inquebrantable.',
  })
</script>

<template>
  <Encabezado
    imagen="cadena"
    titulo="Nadie se hace inquebrantable solo."
    texto="Unbroken Studio es una hora de box, muay thai, kickboxing y acondicionamiento en Coyoacán. Está avalado por peleadores profesionales."
  />
  <Sistema />
</template>
