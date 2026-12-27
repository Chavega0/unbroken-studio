<script setup lang="ts">
  /** Los corazones de la semana: los llenos primero. Es el único lugar con rojo. */
  withDefaults(defineProps<{ llenos: number; total: number; sobreNegro?: boolean; grandes?: boolean }>(), { sobreNegro: false, grandes: false })
</script>

<template>
  <div :class="grandes ? 'grid grid-cols-5 gap-2 sm:gap-6' : 'flex gap-2 sm:gap-3'" role="img" :aria-label="`${llenos} de ${total} corazones`">
    <svg v-for="n in total" :key="n" :viewBox="grandes ? '2.4 3.4 19.2 17.9' : '0 0 24 24'" :class="[grandes ? 'h-auto w-full' : 'size-10 sm:size-12', n <= llenos ? 'fill-heart stroke-heart' : sobreNegro ? 'fill-none stroke-band-foreground/60' : 'fill-none stroke-input']" :stroke-width="grandes ? 0.7 : 1.6" stroke-linejoin="round">
      <path d="M12 20.5 4.2 12.6a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z" />
    </svg>
  </div>
</template>
