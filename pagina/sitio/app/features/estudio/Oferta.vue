<script setup lang="ts">
  import { CheckIcon } from '@lucide/vue'
  import { computed } from 'vue'

  import { APERTURA, HAY_FECHA, PLANES, type ClavePlan } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Icon from '@/design-system/atoms/Icon.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  /** Página de llegada de un plan, con un solo botón. */
  const props = withDefaults(defineProps<{ plan: ClavePlan; titulo: string; texto: string; nota?: string }>(), { nota: '' })
  const p = computed(() => PLANES[props.plan])
</script>

<template>
  <Section tone="band" class="pt-12 pb-20 sm:pt-20 sm:pb-28">
    <Container class="grid gap-x-20 gap-y-12 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <Heading :level="1">{{ titulo }}</Heading>
        <Text size="xl" class="text-band-foreground/80 mt-5 max-w-[38ch]">{{ texto }}</Text>
        <Text v-if="!HAY_FECHA" size="xl" class="mt-5 font-semibold">{{ APERTURA }}.</Text>
        <div class="mt-9"><slot /></div>
        <Text v-if="nota" class="text-band-foreground/75 mt-6 max-w-[46ch]">{{ nota }}</Text>
      </div>
      <div class="border-band-foreground/25 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
        <p class="font-heading text-5xl leading-none font-extrabold tracking-tight tabular-nums sm:text-6xl">{{ p.precio }}</p>
        <p class="mt-3 text-lg">{{ p.cada }}</p>
        <ul class="mt-8 grid gap-3">
          <li v-for="x in p.incluye" :key="x" class="flex gap-3"><Icon :icon="CheckIcon" class="mt-0.5" />{{ x }}</li>
        </ul>
        <p class="text-band-foreground/75 mt-8 leading-relaxed">{{ p.alEntrar }}</p>
      </div>
    </Container>
  </Section>
</template>
