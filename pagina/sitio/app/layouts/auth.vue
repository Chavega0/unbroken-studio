<script setup lang="ts">
  import { ESTUDIO } from '@/assets/estudio'
  import Marca from '@/design-system/molecules/Marca.vue'
  import { Toaster } from '@/design-system/primitives/sonner'

  // Entrar, crear cuenta y contraseña: el logo de un lado y el formulario del otro.
</script>

<template>
  <div class="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
    <aside class="bg-band text-band-foreground flex flex-col justify-between gap-12 px-4 py-6 sm:px-6 lg:p-12">
      <NuxtLink to="/" aria-label="Unbroken Studio, inicio" class="focus-visible:outline-band-foreground w-fit rounded-md">
        <Marca class="w-24 lg:hidden" />
        <Marca forma="completa" class="hidden w-72 lg:block" />
      </NuxtLink>
      <p class="font-heading hidden max-w-[12ch] text-6xl leading-[1.05] font-extrabold tracking-tight lg:block">{{ ESTUDIO.eslogan }}</p>
    </aside>
    <main class="bg-background text-foreground flex justify-center px-4 py-10 sm:px-6 lg:items-center">
      <div class="w-full max-w-md"><slot /></div>
    </main>
  </div>
  <Toaster rich-colors position="top-center" />
</template>
