<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  /** Página de llegada: el título y sus datos de un lado, y del otro lo que hay que hacer. */
  defineProps<{ titulo: string; texto: string; datos: readonly { readonly dato: string; readonly nota: string }[] }>()
</script>

<template>
  <Section tone="band" class="pt-10 pb-16 sm:pt-16 sm:pb-24">
    <Container class="grid gap-x-16 gap-y-10 lg:grid-cols-[1.05fr_1fr] lg:grid-rows-[auto_1fr]">
      <div>
        <Heading :level="1">{{ titulo }}</Heading>
        <Text size="xl" class="text-band-foreground/80 mt-5 max-w-[40ch]">{{ texto }}</Text>
      </div>
      <div class="lg:col-start-2 lg:row-span-2 lg:row-start-1"><slot /></div>
      <dl class="border-band-foreground/25 grid content-start border-t">
        <div v-for="d in datos" :key="d.dato" class="border-band-foreground/25 border-b py-5">
          <dt class="font-heading text-xl font-extrabold tracking-tight">{{ d.dato }}</dt>
          <dd class="text-band-foreground/75 mt-1">{{ d.nota }}</dd>
        </div>
      </dl>
    </Container>
  </Section>
</template>
