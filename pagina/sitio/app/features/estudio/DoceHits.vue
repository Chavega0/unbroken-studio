<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  import { SISTEMA } from './textos'
</script>

<template>
  <Section tone="band" class="pt-6 pb-16 sm:pt-10 sm:pb-24">
    <Container>
      <div class="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-12">
        <Heading :level="2">Doce HITs en 60 minutos</Heading>
        <Text size="lg" class="text-band-foreground/75 lg:max-w-[46ch]">
          Box, muay thai, kickboxing y acondicionamiento en una hora, a tu nivel. Avalado por peleadores profesionales y con sparring opcional.
        </Text>
      </div>

      <!-- Doce barras con el corte del logo: una por HIT. -->
      <div class="relative mt-10 sm:mt-14" aria-hidden="true">
        <div class="grid h-24 grid-cols-12 gap-[2.2%] sm:h-36">
          <div v-for="n in 12" :key="n" class="grid grid-rows-[41fr_30fr_37fr]">
            <span class="bg-band-foreground" /><span /><span class="bg-band-foreground" />
          </div>
        </div>
        <p class="absolute inset-x-0 top-[38%] flex h-[27.8%] items-center justify-between text-xs font-medium tracking-[0.02em] sm:text-base">
          <span v-for="l in ['HIT 1', '60 minutos', 'HIT 12']" :key="l">{{ l }}</span>
        </p>
      </div>

      <dl class="mt-12 grid gap-8 sm:mt-16 lg:grid-cols-3 lg:gap-12">
        <div v-for="s in SISTEMA" :key="s.titulo">
          <dt class="font-heading text-xl font-extrabold tracking-tight">{{ s.titulo }}</dt>
          <dd class="text-band-foreground/75 mt-2 text-base leading-relaxed">{{ s.texto }}</dd>
        </div>
      </dl>
    </Container>
  </Section>
</template>
