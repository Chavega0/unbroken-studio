<script setup lang="ts">
  import { BOTON } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'

  import Colgados from './Colgados.vue'
  import Titulo from './Titulo.vue'

  /** La primera clase, con los guantes que te prestamos. */
  const LLEVAS = ['Te prestamos guantes', 'Trae ropa cómoda y agua', 'Entrenas a tu nivel, con un coach que no te suelta'] as const
</script>

<template>
  <Section tone="band" class="overflow-hidden pt-0 pb-20 sm:pt-0 sm:pb-28 lg:pb-0">
    <Container class="grid gap-x-16 lg:min-h-[46rem] lg:grid-cols-[1.1fr_1fr]">
      <Colgados nombre="guantes-par" class="mx-auto -mt-6 w-[19rem] sm:w-[24rem] lg:order-last lg:w-[32rem]" />
      <div class="self-center pt-10 lg:py-28">
        <Titulo titulo="Tu primera clase es gratis" />
        <ul class="border-band-foreground/20 mt-9 border-t">
          <li v-for="x in LLEVAS" :key="x" class="border-band-foreground/20 border-b py-4 text-lg sm:text-xl">{{ x }}</li>
        </ul>
        <Button variant="band" size="lg" class="mt-9 w-full sm:w-auto" as-child><NuxtLink to="/clase-de-prueba">{{ BOTON.prueba }}</NuxtLink></Button>
      </div>
    </Container>
  </Section>
</template>
