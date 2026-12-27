<script setup lang="ts">
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Tienda from '@/features/estudio/Tienda.vue'

  pagina({
    titulo: 'Tienda | Unbroken Studio',
    descripcion: 'Playeras, guantes y shorts de Unbroken Studio. La playera UBKN y la playera negra se ganan entrenando.',
  })
</script>

<template>
  <Encabezado imagen="playeras" titulo="Hay playeras que se compran y playeras que se ganan." />
  <Tienda />
</template>
