<script setup lang="ts">
  import { ESTUDIO } from '@/assets/estudio'
  import Marca from '@/design-system/molecules/Marca.vue'

  /** El Tren Ligero cruza la página de lado a lado; el estudio queda entre las dos estaciones. */
</script>

<template>
  <figure>
    <div class="relative" aria-hidden="true">
      <div class="bg-foreground absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden"><span class="tren bg-background absolute inset-y-0 left-0 w-[14%]" /></div>
      <div class="relative mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center justify-items-center px-4">
        <span class="border-foreground bg-background size-8 rounded-full border-[6px] sm:size-10" />
        <span class="bg-band text-band-foreground flex h-20 w-32 items-center justify-center rounded-xl sm:h-28 sm:w-48"><Marca class="w-20 sm:w-32" /></span>
        <span class="border-foreground bg-background size-8 rounded-full border-[6px] sm:size-10" />
      </div>
    </div>
    <div class="mx-auto mt-5 grid max-w-7xl grid-cols-[1fr_8rem_1fr] px-4 text-center font-semibold sm:grid-cols-[1fr_12rem_1fr] sm:text-xl">
      <span>{{ ESTUDIO.estaciones[0] }}</span><span aria-hidden="true" /><span>{{ ESTUDIO.estaciones[1] }}</span>
    </div>
    <figcaption class="text-muted-foreground mt-6 px-4 text-center text-lg text-balance">Tren Ligero {{ ESTUDIO.estaciones[0] }} y {{ ESTUDIO.estaciones[1] }}, a 350 metros.</figcaption>
  </figure>
</template>

<style scoped>
  .tren {
    opacity: 0.85;
    transform: translateX(-100%);
  }
  @media (prefers-reduced-motion: no-preference) {
    .tren {
      animation: tren 5.5s cubic-bezier(0.45, 0, 0.55, 1) infinite;
    }
  }
  @keyframes tren {
    to {
      transform: translateX(720%);
    }
  }
</style>
