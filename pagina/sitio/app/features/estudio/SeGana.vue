<script setup lang="ts">
  import { HITS_POR_CLASE, PREMIOS } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Foto from '@/design-system/molecules/Foto.vue'
  import { Button } from '@/design-system/primitives/button'

  import Titulo from './Titulo.vue'

  /** Lo que se gana entrenando, con las playeras de verdad. */
  withDefaults(defineProps<{ sinTienda?: boolean }>(), { sinTienda: false })
  const FOTOS: Record<number, string> = { 100: 'playera-ubkn', 1000: 'playera-negra' }
  const clases = (hits: number) => Math.ceil(hits / HITS_POR_CLASE)
</script>

<template>
  <Section class="overflow-hidden py-20 sm:py-32">
    <Container>
      <Titulo titulo="Esto se gana entrenando">
        <Text size="lg" class="max-w-[30ch] sm:text-xl">Tus HITs se acumulan siempre. Con ellos se ganan las playeras.</Text>
      </Titulo>

      <ol class="mt-14 grid gap-x-6 gap-y-16 sm:mt-20 md:grid-cols-[1fr_0.8fr_1fr] md:items-end lg:grid-cols-[1fr_0.62fr_1fr] lg:gap-x-10">
        <li v-for="p in PREMIOS" :key="p.hits" class="@container">
          <template v-if="FOTOS[p.hits]">
            <div class="relative">
              <!-- El número es adorno: lo que hace falta leer está abajo. -->
              <p class="font-heading text-border text-center leading-[0.8] font-extrabold tracking-[-0.06em] whitespace-nowrap before:content-[attr(data-hits)]"
                :class="p.hits < 1000 ? 'text-[44cqw]' : 'text-[38cqw]'" :data-hits="p.hits" aria-hidden="true" />
              <Foto :nombre="FOTOS[p.hits] ?? ''" :ancho="618" :alto="728" :alt="p.nombre" class="relative mx-auto -mt-[11cqw] w-[78cqw] md:w-[90cqw] lg:w-[80cqw]" />
            </div>
            <h3 class="font-heading mt-6 text-2xl font-extrabold tracking-tight lg:text-3xl">{{ p.nombre }}</h3>
            <p class="text-muted-foreground mt-1 text-lg">Con {{ p.hits.toLocaleString('en-US') }} HITs. Son {{ clases(p.hits) }} clases.{{ p.hits === 1000 ? ` ${p.nota}` : '' }}</p>
          </template>
          <div v-else class="border-foreground border-y-2 py-8 md:mb-1 md:border-b-0 md:pb-0">
            <p class="font-heading text-6xl leading-none font-extrabold tracking-[-0.05em] tabular-nums lg:text-7xl" aria-hidden="true">{{ p.hits }}</p>
            <h3 class="font-heading mt-6 text-2xl font-extrabold tracking-tight md:text-xl lg:text-2xl">{{ p.nombre }}</h3>
            <p class="text-muted-foreground mt-1 text-lg">Con {{ p.hits }} HITs. Son {{ clases(p.hits) }} clases. {{ p.nota }}</p>
          </div>
        </li>
      </ol>
      <Button v-if="!sinTienda" variant="outline" size="lg" class="mt-14 w-full sm:w-auto" as-child><NuxtLink to="/tienda">Ver la tienda</NuxtLink></Button>
    </Container>
  </Section>
</template>
