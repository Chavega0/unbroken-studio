<script setup lang="ts">
  import { CheckIcon } from '@lucide/vue'
  import { computed } from 'vue'

  import { APERTURA, HAY_FECHA, PLANES, type ClavePlan } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Icon from '@/design-system/atoms/Icon.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  import Encabezado from './Encabezado.vue'

  /** Página de llegada de un plan, con un solo botón. */
  const props = withDefaults(defineProps<{ plan: ClavePlan; titulo: string; texto: string; imagen: 'guantes-dos' | 'logo-cuero'; nota?: string }>(), { nota: '' })
  const p = computed(() => PLANES[props.plan])
</script>

<template>
  <Encabezado :titulo="titulo" :texto="`${texto}${HAY_FECHA ? '' : ` ${APERTURA}.`}`" :imagen="imagen"><slot /></Encabezado>
  <Section class="py-16 sm:py-24">
    <Container class="grid gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <p class="font-heading text-[clamp(4.5rem,21vw,7rem)] leading-[0.85] font-extrabold tracking-[-0.05em] tabular-nums lg:text-[8.5rem]">{{ p.precio }}</p>
        <p class="mt-4 text-xl font-semibold sm:text-2xl">{{ p.cada }}</p>
        <Text size="lg" tone="muted" class="mt-6 max-w-[40ch]">{{ p.alEntrar }}</Text>
      </div>
      <div>
        <ul class="border-foreground border-t-2">
          <li v-for="x in p.incluye" :key="x" class="border-border flex gap-4 border-b py-4 text-lg sm:text-xl"><Icon :icon="CheckIcon" size="lg" class="mt-0.5" />{{ x }}</li>
        </ul>
        <Text v-if="nota" size="lg" class="mt-8 max-w-[46ch] font-semibold">{{ nota }}</Text>
      </div>
    </Container>
  </Section>
</template>
