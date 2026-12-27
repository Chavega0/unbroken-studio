<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Agenda from '@/features/cuenta/Agenda.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'

  pagina({
    titulo: 'Agenda | Unbroken Studio',
    descripcion: 'Aparta tu lugar en las clases de la semana: lunes a viernes desde las 7:00 am y sábado a las 10:00 am, en Coyoacán.',
  })
</script>

<template>
  <Encabezado titulo="Aparta tu lugar" texto="Cada clase dura una hora. Puedes apartar con hasta siete días de anticipación." />
  <Section class="pt-8 pb-20 sm:pt-12"><Container><Agenda /></Container></Section>
</template>
