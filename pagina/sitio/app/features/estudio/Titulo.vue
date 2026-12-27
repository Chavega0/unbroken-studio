<script setup lang="ts">
  import Heading from '@/design-system/atoms/Heading.vue'

  /** El título de una sección, con su botón a un lado. */
  defineProps<{ titulo: string }>()
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <Heading :level="2">{{ titulo }}</Heading>
    <slot />
  </div>
</template>
