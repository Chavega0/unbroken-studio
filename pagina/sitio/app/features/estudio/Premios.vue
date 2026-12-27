<script setup lang="ts">
  import { HITS_POR_CLASE, PREMIOS } from '@/assets/estudio'

  /** Lo que se gana entrenando. */
  const clases = (hits: number) => Math.ceil(hits / HITS_POR_CLASE)
</script>

<template>
  <ol class="grid gap-x-8 gap-y-10 sm:grid-cols-3">
    <li v-for="p in PREMIOS" :key="p.hits" class="border-foreground border-t-2 pt-5">
      <p class="font-heading text-4xl leading-none font-extrabold tracking-tight tabular-nums lg:text-5xl">{{ p.hits.toLocaleString('en-US') }}<span class="ml-2 text-xl">HITs</span></p>
      <p class="mt-4 text-lg font-semibold">{{ p.nombre }}</p>
      <p class="text-muted-foreground">{{ p.nota }} Son {{ clases(p.hits) }} clases.</p>
    </li>
  </ol>
</template>
