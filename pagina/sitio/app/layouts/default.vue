<script setup lang="ts">
  import { Toaster } from '@/design-system/primitives/sonner'
  import Cabecera from '@/features/estudio/Cabecera.vue'
  import Pie from '@/features/estudio/Pie.vue'
</script>

<template>
  <div class="bg-background text-foreground flex min-h-dvh flex-col">
    <a href="#contenido" class="bg-background text-foreground sr-only z-50 rounded-md px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Ir al contenido</a>
    <Cabecera />
    <main id="contenido" class="flex-1"><slot /></main>
    <Pie />
  </div>
  <Toaster rich-colors position="top-center" />
</template>
