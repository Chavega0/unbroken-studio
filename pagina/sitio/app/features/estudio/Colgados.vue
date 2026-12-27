<script setup lang="ts">
  import Foto from '@/design-system/molecules/Foto.vue'

  /** Unos guantes colgados de sus agujetas, que se mecen apenas. `par`, `dos` (uno negro y uno blanco) o `kids`. */
  withDefaults(defineProps<{ nombre: 'guantes-par' | 'guantes-dos' | 'guantes-kids'; prisa?: boolean }>(), { prisa: false })
</script>

<template>
  <div aria-hidden="true"><div class="colgados"><Foto :nombre="nombre" :ancho="810" :alto="1062" :prisa="prisa" /></div></div>
</template>

<style scoped>
  .colgados {
    transform-origin: 50% -30%;
  }
  @media (prefers-reduced-motion: no-preference) {
    .colgados {
      animation: mece 3.8s ease-in-out infinite alternate;
    }
  }
  @keyframes mece {
    from {
      transform: rotate(-1.6deg);
    }
    to {
      transform: rotate(1.6deg);
    }
  }
</style>
