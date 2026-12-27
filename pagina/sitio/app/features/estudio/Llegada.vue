<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import { TITULAR } from '@/design-system/atoms/scale'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  import Colgados from './Colgados.vue'

  /** Página de llegada: el título y sus datos de un lado, y del otro lo que hay que hacer, con los guantes colgando encima. */
  defineProps<{ titulo: string; texto: string; guantes: 'guantes-par' | 'guantes-kids'; datos: readonly { readonly dato: string; readonly nota: string }[] }>()
</script>

<template>
  <Section tone="band" class="relative isolate overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
    <div class="muro-lado llegada-muro -z-20" aria-hidden="true" />
    <Colgados :nombre="guantes" prisa class="absolute -z-10 sm:right-4 sm:w-[16rem] lg:hidden" :class="guantes === 'guantes-kids' ? '-top-14 -right-7 w-[min(8.5rem,34vw)]' : '-top-14 -right-12 w-[min(11rem,42vw)]'" />
    <Container class="grid gap-x-20 gap-y-10 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-[auto_1fr]">
      <div>
        <Heading :level="1" class="max-w-[10ch]" :class="titulo.length > 30 ? TITULAR.llegadaLargo : TITULAR.llegada">{{ titulo }}</Heading>
        <Text size="lg" class="mt-6 max-w-[38ch] sm:text-xl">{{ texto }}</Text>
      </div>
      <div class="relative lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-[13rem]">
        <Colgados :nombre="guantes" class="pointer-events-none absolute -top-28 left-1/2 z-10 hidden lg:block" :class="guantes === 'guantes-kids' ? '-ml-[8.5rem] w-[17rem]' : '-ml-[9.5rem] w-[19rem]'" />
        <div class="llegada-tarjeta"><slot /></div>
      </div>
      <dl class="border-band-foreground/25 grid content-start border-t">
        <div v-for="d in datos" :key="d.dato" class="border-band-foreground/25 border-b py-5">
          <dt class="font-heading text-2xl font-extrabold tracking-tight">{{ d.dato }}</dt>
          <dd class="text-band-foreground/75 mt-1 text-lg">{{ d.nota }}</dd>
        </div>
      </dl>
    </Container>
  </Section>
</template>

<style scoped>
  .llegada-muro {
    left: 85%;
    height: 34rem;
  }
  @media (min-width: 64rem) {
    .llegada-muro {
      left: 75%;
      height: 52rem;
    }
    /* Los guantes bajan hasta la tarjeta: lo escrito empieza debajo de ellos. */
    .llegada-tarjeta > :deep(*) {
      padding-top: 6.5rem;
    }
  }
</style>
