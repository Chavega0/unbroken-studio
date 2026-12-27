<script setup lang="ts">
  /** La carta a quien vas a ser en un año: una hoja en blanco que ya trae el saludo. */
</script>

<template>
  <div class="relative" aria-hidden="true">
    <div class="carta bg-card shadow-raised absolute inset-0 rotate-3" />
    <div class="carta bg-card shadow-raised relative -rotate-2 px-7 pt-9 pb-12 sm:px-12 sm:pt-14 sm:pb-20">
      <p class="font-heading text-[clamp(1.75rem,7.4vw,2.5rem)] leading-[1.15] font-extrabold tracking-tight">Hola. Soy tú, hace un año.</p>
      <div class="carta-lineas mt-8 sm:mt-10" />
    </div>
  </div>
</template>

<style scoped>
  .carta {
    border-radius: 0.25rem;
  }
  .carta-lineas {
    height: 13.5rem;
    background: repeating-linear-gradient(to bottom, transparent 0 2.625rem, var(--border) 2.625rem 2.7rem);
  }
</style>
