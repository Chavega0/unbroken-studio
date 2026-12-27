<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { APERTURA, BOTON, HAY_FECHA, HITS_POR_CLASE } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Doce from '@/design-system/molecules/Doce.vue'
  import Quiebre from '@/design-system/molecules/Quiebre.vue'
  import Costal from '@/design-system/organisms/Costal.vue'
  import { Button } from '@/design-system/primitives/button'

  /** La portada: el costal responde a cada golpe y doce llenan un corazón, igual que una clase. */
  const golpes = ref(0)
  const van = computed(() => (golpes.value ? ((golpes.value - 1) % HITS_POR_CLASE) + 1 : 0))
</script>

<template>
  <section class="portada bg-band text-band-foreground relative isolate overflow-hidden">
    <div class="muro portada-muro absolute inset-0 -z-10" aria-hidden="true" />
    <Costal :van="van" class="portada-costal" @golpe="golpes++" />
    <div class="portada-sombra pointer-events-none absolute inset-x-0 bottom-0" aria-hidden="true" />
    <Container class="portada-texto pointer-events-none relative flex flex-col justify-end">
      <h1 class="portada-titulo font-heading font-extrabold">
        <Quiebre :golpes="golpes">Hoy le <br class="hidden lg:block" >ganas <br class="lg:hidden" >al <br class="hidden lg:block" >de ayer.</Quiebre>
      </h1>
      <Text size="lg" class="mt-3 max-w-[34ch] leading-snug sm:mt-7 sm:text-xl lg:max-w-[38ch] lg:text-2xl lg:leading-snug">
        Box, muay thai y kickboxing en Coyoacán.{{ ' ' }}<strong v-if="!HAY_FECHA" class="font-semibold whitespace-nowrap">{{ APERTURA }}.</strong>
      </Text>
      <Button variant="band" size="lg" class="pointer-events-auto mt-4 w-full sm:mt-8 sm:w-auto sm:self-start" as-child><NuxtLink to="/clase-de-prueba">{{ BOTON.prueba }}</NuxtLink></Button>
      <Doce :van="van" class="mt-5 w-full sm:mt-12 lg:max-w-[min(42rem,50vw)]">
        <template v-if="!van"><span>Pégale al costal</span><span>12 HITs</span></template>
        <template v-else-if="van < HITS_POR_CLASE"><span>HIT {{ van }}</span><span>{{ van === HITS_POR_CLASE - 1 ? 'Falta 1' : `Faltan ${HITS_POR_CLASE - van}` }}</span></template>
        <template v-else><span>12 HITs, un corazón</span><span>Eso es una clase</span></template>
      </Doce>
    </Container>
  </section>
</template>

<style scoped>
  .portada {
    min-height: clamp(35rem, calc(100svh - 4.5rem), 50rem);
  }
  .portada-texto {
    min-height: inherit;
    padding-block: 15rem 1.5rem;
  }
  .portada-titulo {
    font-size: min(14.2vw, 6.5rem);
    line-height: 0.94;
    letter-spacing: -0.045em;
  }
  /* En celular el costal queda atrás y arriba; el texto sale de lo oscuro. */
  .portada-costal {
    position: absolute;
    top: calc(3.1rem - 19.35rem);
    left: 50%;
    width: 10.3rem;
    margin-left: -5.15rem;
  }
  .portada-sombra {
    height: 25rem;
    background: linear-gradient(to top, var(--band) 55%, color-mix(in srgb, var(--band) 70%, transparent) 78%, transparent);
  }
  @media (min-width: 64rem) {
    .portada {
      min-height: clamp(40rem, calc(100svh - 4.5rem), 62rem);
    }
    .portada-muro {
      inset: 0 -27% 0 27%;
      background-size: auto 112%;
    }
    .portada-texto {
      padding-block: 3rem 3.25rem;
    }
    .portada-titulo {
      font-size: clamp(5rem, min(11.2vw, 17.5svh), 11rem);
      line-height: 0.88;
    }
    .portada-costal {
      top: -38svh;
      left: auto;
      right: clamp(7rem, 14vw, 17rem);
      width: 33svh;
      margin-left: 0;
    }
    .portada-sombra {
      display: none;
    }
  }
</style>
