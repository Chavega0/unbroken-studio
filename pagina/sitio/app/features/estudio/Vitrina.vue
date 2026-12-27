<script setup lang="ts">
  import { TIENDA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'

  import Producto from './Producto.vue'
  import Titulo from './Titulo.vue'

  const [primero, ...demas] = TIENDA
</script>

<template>
  <Section space="lg">
    <Container>
      <Titulo titulo="Tienda">
        <Button variant="outline" as-child><NuxtLink to="/tienda">Comprar</NuxtLink></Button>
      </Titulo>
      <div class="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-10 sm:gap-x-6 lg:grid-cols-4">
        <div v-if="primero" class="col-span-2 lg:row-span-2"><Producto :producto="primero" alto /></div>
        <Producto v-for="p in demas" :key="p.nombre" :producto="p" />
      </div>
    </Container>
  </Section>
</template>
