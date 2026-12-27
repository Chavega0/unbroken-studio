<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  /** Así abre cada página: en negro, con su título y una línea. */
  defineProps<{ titulo: string; texto?: string }>()
</script>

<template>
  <Section tone="band" class="pt-12 pb-14 sm:pt-20 sm:pb-20">
    <Container>
      <Heading :level="1" class="max-w-[18ch]">{{ titulo }}</Heading>
      <Text v-if="texto" size="xl" class="text-band-foreground/80 mt-5 max-w-[52ch]">{{ texto }}</Text>
      <div v-if="$slots.default" class="mt-8"><slot /></div>
    </Container>
  </Section>
</template>
