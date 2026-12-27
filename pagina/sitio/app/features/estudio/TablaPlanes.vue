<script setup lang="ts">
  import { HAY_CUENTAS, PLANES, type ClavePlan } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'

  import Titulo from './Titulo.vue'

  const ORDEN: readonly ClavePlan[] = ['comercial', '2x1', 'kids', 'elite']
</script>

<template>
  <Section space="lg">
    <Container>
      <Titulo titulo="Planes">
        <Button as-child><NuxtLink to="/planes">{{ HAY_CUENTAS ? 'Inscríbete' : 'Ver planes' }}</NuxtLink></Button>
      </Titulo>
      <ul class="border-foreground mt-8 border-t-2 sm:mt-10">
        <li v-for="p in ORDEN.map(c => PLANES[c])" :key="p.clave">
          <NuxtLink
            :to="{ path: '/planes', hash: `#${p.clave}` }"
            class="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 sm:py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]"
            :class="p.clave === 'elite' ? 'bg-band text-band-foreground px-5 sm:px-8' : 'border-border border-b'"
          >
            <span class="font-heading text-2xl font-extrabold tracking-tight underline-offset-4 group-hover:underline sm:text-3xl">{{ p.nombre }}</span>
            <span class="font-heading text-right text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl lg:order-last lg:min-w-[7ch]">{{ p.precio }}</span>
            <span :class="p.clave === 'elite' ? 'text-band-foreground/75' : 'text-muted-foreground'">{{ p.resumen }}</span>
            <span class="max-w-[12ch] text-right sm:max-w-none lg:order-last lg:col-start-3" :class="p.clave === 'elite' ? 'text-band-foreground/75' : 'text-muted-foreground'">{{ p.cada }}</span>
          </NuxtLink>
        </li>
      </ul>
    </Container>
  </Section>
</template>
