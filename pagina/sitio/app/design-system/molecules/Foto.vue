<script setup lang="ts">
  import { ref } from 'vue'

  /** Una imagen de `/img`: AVIF para quien puede y WebP para los demás. Con `prisa` se baja antes que el resto. */
  withDefaults(defineProps<{ nombre: string; ancho: number; alto: number; alt?: string; prisa?: boolean }>(), { alt: '', prisa: false })
  /** Si el AVIF no llega, se pide el otro: el navegador no lo hace solo. */
  const sinAvif = ref(false)
</script>

<template>
  <picture class="block">
    <source v-if="!sinAvif" type="image/avif" :srcset="`/img/${nombre}.avif`" >
    <img
      :src="`/img/${nombre}.webp`"
      :alt="alt"
      :width="ancho"
      :height="alto"
      :loading="prisa ? 'eager' : 'lazy'"
      :fetchpriority="prisa ? 'high' : undefined"
      decoding="async"
      draggable="false"
      class="block h-auto w-full select-none"
      @error="sinAvif = true"
    >
  </picture>
</template>
