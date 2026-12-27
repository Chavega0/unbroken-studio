<script setup lang="ts">
  import { HAY_CUENTAS, HAY_FECHA, TIENDA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  import Producto from './Producto.vue'
  import Titulo from './Titulo.vue'

  const seGana = TIENDA.filter(p => p.seGana && p.foto)
  const seCompra = TIENDA.filter(p => !p.seGana)
  const conFoto = seCompra.filter(p => p.foto)
  /** Lo que todavía no tiene foto se anota en una lista, sin recuadros vacíos. */
  const sinFoto = seCompra.filter(p => !p.foto)
</script>

<template>
  <Section class="pt-16 pb-20 sm:pt-28 sm:pb-32">
    <Container class="grid gap-24 sm:gap-32">
      <section>
        <Titulo titulo="Se gana"><Text size="lg" class="max-w-[34ch] sm:text-xl">Cada clase suma 12 HITs. Al llegar a los que pide, te la entregamos en recepción.</Text></Titulo>
        <div class="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-14 sm:gap-x-8"><Producto v-for="p in seGana" :key="p.nombre" :producto="p" /></div>
      </section>
      <section>
        <Titulo titulo="Se compra"><Text size="lg" class="max-w-[34ch] sm:text-xl">{{ HAY_FECHA ? 'Lo encuentras en recepción, de lunes a sábado.' : 'Lo encuentras en recepción desde que abramos.' }}</Text></Titulo>
        <div class="mt-10 grid gap-x-8 gap-y-10 sm:mt-14 sm:grid-cols-2">
          <Producto v-for="p in conFoto" :key="p.nombre" :producto="p" sin-nota />
          <ul v-if="sinFoto.length" class="border-foreground self-start border-t-2">
            <li v-for="p in sinFoto" :key="p.nombre" class="border-border flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b py-6">
              <h3 class="font-heading text-2xl font-extrabold tracking-tight sm:text-4xl">{{ p.nombre }}</h3>
              <span v-if="p.precio" class="text-lg">{{ p.precio }}</span>
              <Button v-if="HAY_CUENTAS && p.liga" as-child><a :href="p.liga">Comprar</a></Button>
            </li>
          </ul>
        </div>
      </section>
    </Container>
  </Section>
</template>
