<script setup lang="ts">
  import { PLANES } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Prueba from '@/features/cuenta/Prueba.vue'
  import Llegada from '@/features/estudio/Llegada.vue'
  import { pagina } from '@/features/estudio/pagina'
  import PlanDetalle from '@/features/estudio/PlanDetalle.vue'

  pagina({
    titulo: 'Kids | Box y muay thai para niñas y niños en Coyoacán | Unbroken Studio',
    descripcion: 'Disciplina y confianza desde chicos. De lunes a jueves a las 5:00 pm, con su propio grupo. Su primera clase es gratis.',
  })
  const DATOS = [
    { dato: 'De lunes a jueves, 5:00 pm', nota: 'Una hora, con su propio grupo de hasta doce.' },
    { dato: 'Técnica, juego y disciplina', nota: 'Aprenden box y muay thai a su ritmo.' },
    { dato: 'Le prestamos guantes', nota: 'Su primera clase es gratis.' },
  ] as const
</script>

<template>
  <Llegada titulo="Disciplina y confianza desde chicos." texto="Kids tiene su propia clase, su propio grupo y un coach que conoce su avance." :datos="DATOS"><Prueba kids /></Llegada>
  <Section class="pb-10"><Container><PlanDetalle :plan="PLANES.kids" /></Container></Section>
</template>
