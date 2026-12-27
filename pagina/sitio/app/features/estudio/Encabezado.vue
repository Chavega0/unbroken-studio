<script setup lang="ts">
  import { computed } from 'vue'

  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import { TITULAR } from '@/design-system/atoms/scale'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Foto from '@/design-system/molecules/Foto.vue'

  import Colgados from './Colgados.vue'

  /** Así abre cada página: en negro, con su título, una línea y, si lleva, una imagen que cuelga de arriba. */
  const props = withDefaults(defineProps<{ titulo: string; texto?: string; imagen?: 'costal' | 'guantes-par' | 'guantes-dos' | 'cadena' | 'logo-cuero' | 'playeras' }>(), { texto: '', imagen: undefined })
  /** Un título largo, o con una palabra larga, va un poco más chico para que quepa en el celular. */
  const palabraLarga = computed(() => props.titulo.split(' ').some(p => p.length > 10))
  const forma = computed(() => (props.titulo.length > 24 ? `max-w-[14ch] ${TITULAR.largo}` : palabraLarga.value ? `max-w-[12ch] ${TITULAR.palabra}` : `max-w-[9ch] ${TITULAR.pagina}`))
</script>

<template>
  <Section tone="band" class="encabezado relative isolate overflow-hidden" :class="[imagen && `con-imagen con-${imagen}`, (imagen === 'cadena' || imagen === 'logo-cuero') && 'con-banda']">
    <template v-if="imagen">
      <div class="muro-lado encabezado-muro -z-20" aria-hidden="true" />
      <div class="absolute -z-10" :class="`va-${imagen}`" aria-hidden="true">
        <Colgados v-if="imagen === 'guantes-par' || imagen === 'guantes-dos'" :nombre="imagen" prisa />
        <template v-else-if="imagen === 'playeras'">
          <Foto nombre="playera-negra" :ancho="618" :alto="728" class="absolute top-[4%] -left-[36%] w-full -rotate-6" />
          <Foto nombre="playera-ubkn" :ancho="618" :alto="728" class="relative w-full rotate-3" />
        </template>
        <Foto v-else :nombre="imagen" :ancho="imagen === 'costal' ? 668 : imagen === 'cadena' ? 1000 : 1400" :alto="imagen === 'costal' ? 3193 : imagen === 'cadena' ? 620 : 868" prisa />
      </div>
    </template>
    <Container class="relative">
      <Heading :level="1" :class="forma">{{ titulo }}</Heading>
      <Text v-if="texto" size="lg" class="mt-8 sm:text-xl" :class="imagen ? 'max-w-[34ch] lg:max-w-[42ch]' : 'max-w-[52ch]'">{{ texto }}</Text>
      <div v-if="$slots.default" class="mt-8"><slot /></div>
    </Container>
  </Section>
</template>

<style scoped>
  .encabezado {
    padding-block: 3.5rem 3.5rem;
  }
  .encabezado-muro {
    left: calc(100% - 4rem);
    height: 130%;
  }
  .va-guantes-par,
  .va-guantes-dos {
    top: -3.25rem;
    right: -1.75rem;
    width: min(9.75rem, 38vw);
  }
  .va-guantes-dos {
    right: -0.75rem;
    width: min(9rem, 35vw);
  }
  /* En el celular, el costal y las playeras van arriba y el título debajo, para que no se encimen. */
  .con-costal {
    padding-top: 12.25rem;
  }
  .con-playeras {
    padding-top: 13rem;
  }
  .va-costal {
    top: -11.25rem;
    left: calc(68% - 3.75rem);
    width: 7.5rem;
    mask-image: linear-gradient(to bottom, var(--band) 62%, transparent 76%);
  }
  .va-playeras {
    top: 1.25rem;
    left: calc(56% - 5rem);
    width: 10rem;
  }
  @media (max-width: 39.99rem) {
    .con-costal .encabezado-muro {
      left: 72%;
    }
    .con-playeras .encabezado-muro {
      left: 56%;
      height: 150%;
    }
  }
  .va-cadena,
  .va-logo-cuero {
    inset: 0 0 auto;
    height: 15rem;
    mask-image: linear-gradient(to bottom, var(--band) 45%, transparent 96%);
  }
  .con-banda {
    padding-top: 11rem;
  }
  .va-cadena :deep(img),
  .va-logo-cuero :deep(img) {
    position: absolute;
    inset: 0;
    height: 100%;
    width: 100%;
    object-fit: cover;
  }
  .va-cadena :deep(img) {
    object-position: 50% 0;
  }
  @media (min-width: 40rem) {
    .encabezado {
      padding-block: 5.5rem 6rem;
    }
    .con-banda {
      padding-top: 6.5rem;
    }
    .va-cadena,
    .va-logo-cuero {
      inset: 0 -6rem 0 auto;
      width: 62%;
      height: auto;
      mask-image: linear-gradient(to right, transparent, var(--band) 45%);
    }
    .va-cadena {
      right: -9rem;
    }
    .encabezado-muro {
      left: calc(100% - 8rem);
    }
    .va-guantes-par,
    .va-guantes-dos {
      right: 1.5rem;
      width: 15rem;
    }
    .va-costal {
      top: -17.5rem;
      right: 2.5rem;
      left: auto;
      width: 10.5rem;
      mask-image: none;
    }
    .va-playeras {
      top: 1.5rem;
      right: 1.5rem;
      left: auto;
      width: 13rem;
    }
  }
  @media (min-width: 64rem) {
    .encabezado {
      padding-block: 7rem 7.5rem;
    }
    .con-imagen {
      min-height: 34rem;
    }
    .con-banda {
      padding-top: 7rem;
    }
    .encabezado-muro {
      left: calc(100% - max(15rem, 50vw - 23rem));
      height: 125%;
    }
    .va-guantes-par,
    .va-guantes-dos {
      top: -3rem;
      right: max(3rem, calc(50vw - 36rem));
      width: 25rem;
    }
    .va-costal {
      top: -26rem;
      right: max(6rem, calc(50vw - 31rem));
      width: 16rem;
    }
    .va-playeras {
      top: 3.5rem;
      right: max(3rem, calc(50vw - 37rem));
      width: 22rem;
    }
    .va-cadena {
      right: -15rem;
    }
  }
</style>
