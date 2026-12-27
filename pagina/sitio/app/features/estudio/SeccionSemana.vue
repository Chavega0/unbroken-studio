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
  <Section tone="band" class="py-20 sm:py-32">
    <Container>
      <Titulo titulo="Clases de la semana">
        <Button v-if="HAY_FECHA" variant="band" size="lg" class="w-full sm:w-auto" as-child><NuxtLink to="/agenda">{{ BOTON.agenda }}</NuxtLink></Button>
        <Text v-else size="lg" class="font-semibold sm:text-xl">{{ APERTURA }}</Text>
      </Titulo>
      <div class="mt-10 sm:mt-14"><Semana sobre-negro /></div>
    </Container>
  </Section>
</template>
