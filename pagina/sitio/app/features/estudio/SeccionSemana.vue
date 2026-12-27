<script setup lang="ts">
  import { APERTURA, BOTON, HAY_FECHA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  import Semana from './Semana.vue'
  import Titulo from './Titulo.vue'
</script>

<template>
  <Section class="pt-4 pb-16 sm:pb-24">
    <Container>
      <Titulo titulo="Clases de la semana">
        <Button v-if="HAY_FECHA" as-child><NuxtLink to="/agenda">{{ BOTON.agenda }}</NuxtLink></Button>
        <Text v-else size="lg" class="font-semibold">{{ APERTURA }}</Text>
      </Titulo>
      <div class="mt-8 sm:mt-10"><Semana /></div>
    </Container>
  </Section>
</template>
