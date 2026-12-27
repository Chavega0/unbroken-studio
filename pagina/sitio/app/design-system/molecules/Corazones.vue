<script setup lang="ts">
  /** Los corazones de la semana: los llenos primero. Es el único lugar con rojo. */
  withDefaults(defineProps<{ llenos: number; total: number; sobreNegro?: boolean }>(), { sobreNegro: false })
</script>

<template>
  <div class="flex gap-2 sm:gap-3" role="img" :aria-label="`${llenos} de ${total} corazones`">
    <svg v-for="n in total" :key="n" viewBox="0 0 24 24" class="size-10 sm:size-12" :class="n <= llenos ? 'fill-heart stroke-heart' : sobreNegro ? 'fill-none stroke-band-foreground/60' : 'fill-none stroke-input'" stroke-width="1.6" stroke-linejoin="round">
      <path d="M12 20.5 4.2 12.6a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z" />
    </svg>
  </div>
</template>
