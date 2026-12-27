<script setup lang="ts">
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import Llegar from '@/features/estudio/Llegar.vue'
  import { pagina } from '@/features/estudio/pagina'

  pagina({
    titulo: 'Contacto y cómo llegar | Unbroken Studio',
    descripcion: 'Av. División del Norte 3396, Xotepingo, Coyoacán. A 350 metros del Tren Ligero La Virgen y Xotepingo.',
  })
</script>

<template>
  <Encabezado titulo="Te queda de paso." texto="Estamos sobre División del Norte, entre dos estaciones del Tren Ligero." />
  <Llegar />
</template>
