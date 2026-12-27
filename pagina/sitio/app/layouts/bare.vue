<script setup lang="ts">
  import { Toaster } from '@/design-system/primitives/sonner'
</script>

<template>
  <slot />
  <Toaster rich-colors position="top-center" />
</template>
