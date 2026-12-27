<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'

  import Semana from './Semana.vue'
  import Titulo from './Titulo.vue'
</script>

<template>
  <Section class="pt-4 pb-16 sm:pb-24">
    <Container>
      <Titulo titulo="Clases de la semana">
        <Button as-child><NuxtLink to="/agenda">Aparta tu lugar</NuxtLink></Button>
      </Titulo>
      <div class="mt-8 sm:mt-10"><Semana /></div>
    </Container>
  </Section>
</template>
