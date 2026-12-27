<script setup lang="ts">
  import { ESTUDIO } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  import Linea from './Linea.vue'
  import Titulo from './Titulo.vue'
</script>

<template>
  <Section class="overflow-hidden py-20 sm:py-32">
    <Container>
      <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
        <div>
          <Titulo titulo="Te queda de paso" />
          <Text size="lg" class="mt-6 sm:text-xl">{{ ESTUDIO.calle }}<br >{{ ESTUDIO.colonia }}, {{ ESTUDIO.ciudad }}</Text>
        </div>
        <Button size="lg" class="w-full sm:w-auto" as-child><a :href="ESTUDIO.mapa" target="_blank" rel="noopener">Cómo llegar</a></Button>
      </div>
    </Container>
    <Linea class="mt-16 sm:mt-24" />
  </Section>
</template>
