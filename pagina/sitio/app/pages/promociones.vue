<script setup lang="ts">
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Promociones from '@/features/estudio/Promociones.vue'

  pagina({
    titulo: 'Promociones | Unbroken Studio',
    descripcion: 'Socio fundador, 2x1 y Élite: tres formas de entrenar por menos en Unbroken Studio, Coyoacán.',
  })
</script>

<template>
  <Encabezado titulo="Promociones" imagen="guantes-dos" texto="Tu primera clase es gratis. Después, elige cómo entrar." />
  <Promociones />
</template>
