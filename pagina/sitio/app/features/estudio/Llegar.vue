<script setup lang="ts">
  import { APERTURA, ESTUDIO, HAY_FECHA, whatsapp } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  import Linea from './Linea.vue'
  import Titulo from './Titulo.vue'

  const platica = whatsapp('Hola, llegué por la página de Unbroken Studio.')
</script>

<template>
  <Section class="overflow-hidden py-16 sm:py-28">
    <Linea />
    <Container class="mt-20 grid gap-x-20 gap-y-12 sm:mt-28 lg:grid-cols-[1.2fr_1fr] lg:items-end">
      <div>
        <Titulo :titulo="ESTUDIO.calle" />
        <Text size="lg" class="mt-6 sm:text-xl">{{ ESTUDIO.colonia }}, {{ ESTUDIO.ciudad }}</Text>
        <div class="mt-8 flex flex-wrap gap-3">
          <Button size="lg" class="w-full sm:w-auto" as-child><a :href="ESTUDIO.mapa" target="_blank" rel="noopener">Cómo llegar</a></Button>
          <Button v-if="platica" variant="outline" size="lg" class="w-full sm:w-auto" as-child><a :href="platica" target="_blank" rel="noopener">WhatsApp</a></Button>
        </div>
      </div>
      <dl class="border-foreground border-t-2 text-lg">
        <div v-if="!HAY_FECHA" class="border-border border-b py-5"><dt class="sr-only">Apertura</dt><dd class="font-heading text-2xl font-extrabold tracking-tight">{{ APERTURA }}</dd></div>
        <div class="border-border flex flex-wrap justify-between gap-x-6 border-b py-5"><dt>Lunes a viernes</dt><dd class="font-semibold tabular-nums">7:00 am a 9:00 pm</dd></div>
        <div class="border-border flex flex-wrap justify-between gap-x-6 border-b py-5"><dt>Sábado</dt><dd class="font-semibold tabular-nums">Desde las 8:00 am</dd></div>
      </dl>
    </Container>
  </Section>
</template>
