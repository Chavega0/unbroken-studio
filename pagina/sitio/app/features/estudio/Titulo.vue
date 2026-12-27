<script setup lang="ts">
  import Heading from '@/design-system/atoms/Heading.vue'
  import { TITULAR } from '@/design-system/atoms/scale'

  /** El título grande de una sección. A un lado va su botón o una línea. */
  defineProps<{ titulo: string }>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
    <Heading :level="2" class="max-w-[13ch]" :class="TITULAR.seccion">{{ titulo }}</Heading>
    <slot />
  </div>
</template>
