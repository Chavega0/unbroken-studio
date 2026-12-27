<script setup lang="ts">
  import { useHead } from '#imports'

  import DoceHits from '@/features/estudio/DoceHits.vue'
  import { datosDelEstudio } from '@/features/estudio/negocio'
  import { pagina } from '@/features/estudio/pagina'
  import Portada from '@/features/estudio/Portada.vue'
  import SeccionSemana from '@/features/estudio/SeccionSemana.vue'
  import TablaPlanes from '@/features/estudio/TablaPlanes.vue'
  import Vitrina from '@/features/estudio/Vitrina.vue'

  pagina({
    titulo: 'Unbroken Studio | Muay thai, box y kickboxing en Coyoacán',
    descripcion: 'Clases de una hora con doce HITs: box, muay thai, kickboxing y acondicionamiento, a tu nivel. Tu primera clase es gratis. Av. División del Norte 3396, Coyoacán.',
  })
  useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(datosDelEstudio()) }] })
</script>

<template>
  <Portada />
  <DoceHits />
  <TablaPlanes />
  <SeccionSemana />
  <Vitrina />
</template>
