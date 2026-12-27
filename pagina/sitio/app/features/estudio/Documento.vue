<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'

  /** Un texto largo: aviso, términos, soporte. */
  defineProps<{ secciones: readonly { readonly titulo: string; readonly parrafos: readonly string[] }[]; nota?: string }>()
</script>

<template>
  <Section space="lg">
    <Container width="sm">
      <section v-for="s in secciones" :key="s.titulo" class="not-first:mt-10">
        <Heading :level="3" as="h2">{{ s.titulo }}</Heading>
        <p v-for="t in s.parrafos" :key="t" class="mt-3 leading-relaxed">{{ t }}</p>
      </section>
      <p v-if="nota" class="text-muted-foreground mt-12 text-[0.9375rem]">{{ nota }}</p>
      <div v-if="$slots.default" class="mt-12"><slot /></div>
    </Container>
  </Section>
</template>
