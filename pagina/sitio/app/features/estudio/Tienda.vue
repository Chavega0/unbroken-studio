<script setup lang="ts">
  import { HAY_FECHA, TIENDA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'

  import Producto from './Producto.vue'

  const GRUPOS = [
    { titulo: 'Se gana', texto: 'Cada clase suma 12 HITs. Al llegar a los que pide, te la entregamos en recepción.', lista: TIENDA.filter(p => p.seGana), columnas: 'sm:grid-cols-2' },
    { titulo: 'Se compra', texto: HAY_FECHA ? 'Lo encuentras en recepción, de lunes a sábado.' : 'Lo encuentras en recepción desde que abramos.', lista: TIENDA.filter(p => !p.seGana), columnas: 'sm:grid-cols-3' },
  ]
</script>

<template>
  <Section class="pt-12 pb-20 sm:pt-16 sm:pb-28">
    <Container class="grid gap-20">
      <section v-for="g in GRUPOS" :key="g.titulo">
        <Heading :level="2">{{ g.titulo }}</Heading>
        <Text size="lg" class="mt-3">{{ g.texto }}</Text>
        <div class="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6" :class="g.columnas">
          <!-- En celular, si son nones, el primero ocupa todo lo ancho. -->
          <Producto v-for="(p, i) in g.lista" :key="p.nombre" :producto="p" :sin-nota="!p.seGana" :class="i === 0 && g.lista.length % 2 ? 'col-span-2 sm:col-span-1' : ''" />
        </div>
      </section>
    </Container>
  </Section>
</template>
