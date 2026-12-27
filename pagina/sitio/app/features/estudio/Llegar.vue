<script setup lang="ts">
  import { APERTURA, ESTUDIO, HAY_FECHA, whatsapp } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  const platica = whatsapp('Hola, llegué por la página de Unbroken Studio.')
</script>

<template>
  <Section space="lg">
    <Container>
      <div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <Heading :level="2">{{ ESTUDIO.calle }}</Heading>
          <Text size="lg" class="mt-3">{{ ESTUDIO.colonia }}, {{ ESTUDIO.ciudad }}</Text>
          <Text v-if="!HAY_FECHA" size="lg" class="mt-6 font-semibold">{{ APERTURA }}.</Text>
          <dl class="border-border mt-8 border-t">
            <div class="border-border flex justify-between gap-6 border-b py-4"><dt>Lunes a viernes</dt><dd class="font-semibold tabular-nums">7:00 am a 9:00 pm</dd></div>
            <div class="border-border flex justify-between gap-6 border-b py-4"><dt>Sábado</dt><dd class="font-semibold tabular-nums">Desde las 8:00 am</dd></div>
          </dl>
          <div class="mt-8 flex flex-wrap gap-3">
            <Button as-child><a :href="ESTUDIO.mapa" target="_blank" rel="noopener">Cómo llegar</a></Button>
            <Button v-if="platica" variant="outline" as-child><a :href="platica" target="_blank" rel="noopener">WhatsApp</a></Button>
          </div>
        </div>
        <figure class="bg-muted rounded-xl px-5 py-12 sm:px-10 sm:py-16">
          <div class="relative" aria-hidden="true">
            <div class="bg-foreground absolute inset-x-[16.6%] top-1/2 h-1 -translate-y-1/2" />
            <div class="relative grid grid-cols-3 items-center justify-items-center">
              <span class="border-foreground bg-muted size-6 rounded-full border-4" />
              <span class="bg-foreground size-12 rounded-md" />
              <span class="border-foreground bg-muted size-6 rounded-full border-4" />
            </div>
          </div>
          <div class="mt-5 grid grid-cols-3 text-center text-[0.9375rem] leading-snug sm:text-base">
            <span>{{ ESTUDIO.estaciones[0] }}</span><span class="font-semibold">Unbroken Studio</span><span>{{ ESTUDIO.estaciones[1] }}</span>
          </div>
          <figcaption class="mt-8 text-center text-balance">Tren Ligero {{ ESTUDIO.estaciones[0] }} y {{ ESTUDIO.estaciones[1] }}, a 350 metros.</figcaption>
        </figure>
      </div>
    </Container>
  </Section>
</template>
