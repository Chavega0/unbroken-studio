<script setup lang="ts">
  import { APERTURA, BOTON, HAY_FECHA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'
  import Agenda from '@/features/cuenta/Agenda.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Semana from '@/features/estudio/Semana.vue'

  pagina({
    titulo: 'Agenda | Unbroken Studio',
    descripcion: `${HAY_FECHA ? 'Aparta tu lugar en las' : 'Las'} clases de la semana: lunes a viernes desde las 7:00 am y sábado a las 10:00 am, en Coyoacán.`,
  })
</script>

<template>
  <Encabezado v-if="HAY_FECHA" titulo="Aparta tu lugar" imagen="costal" texto="Cada clase dura una hora. Puedes apartar con hasta siete días de anticipación." />
  <Encabezado v-else titulo="Clases de la semana" imagen="costal" :texto="`${APERTURA}. Cada clase dura una hora.`">
    <Button variant="band" size="lg" as-child><NuxtLink to="/clase-de-prueba">{{ BOTON.prueba }}</NuxtLink></Button>
  </Encabezado>
  <Section class="pt-10 pb-20 sm:pt-16 sm:pb-28"><Container><Agenda v-if="HAY_FECHA" /><Semana v-else /></Container></Section>
</template>
