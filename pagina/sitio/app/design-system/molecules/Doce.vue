<script setup lang="ts">
  import { useId } from 'vue'

  /** Doce barras con el corte del logo, una por HIT, y el corazón que se llena con ellas. El texto cruza el corte, como UNBROKEN. */
  defineProps<{ van: number }>()
  const id = useId()
  const CORAZON = 'M12 20.5 4.2 12.6a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z'
</script>

<template>
  <div class="flex items-center gap-4 sm:gap-6">
    <svg viewBox="2 3 20 18.6" class="doce-corazon w-11 shrink-0 overflow-visible sm:w-16" :class="van === 12 ? 'doce-late' : ''" aria-hidden="true">
      <clipPath :id="id"><path :d="CORAZON" /></clipPath>
      <g :clip-path="`url(#${id})`"><rect x="2" y="4" width="20" height="17" class="fill-heart doce-sube" :style="{ transform: `translateY(${100 - (van / 12) * 100}%)` }" /></g>
      <path :d="CORAZON" fill="none" stroke-width="1.3" stroke-linejoin="round" :class="van === 12 ? 'stroke-heart' : 'stroke-band-foreground'" />
    </svg>
    <div class="relative h-13 flex-1 sm:h-20">
      <div class="grid h-full grid-cols-12 gap-[1.8%]" aria-hidden="true">
        <div v-for="n in 12" :key="n" class="grid grid-rows-[40fr_31fr_36fr]">
          <span class="doce-barra" :class="n <= van ? 'bg-band-foreground' : 'bg-band-foreground/20'" /><span /><span class="doce-barra" :class="n <= van ? 'bg-band-foreground' : 'bg-band-foreground/20'" />
        </div>
      </div>
      <p class="absolute inset-x-0 top-[37.4%] flex h-[29%] items-center justify-between text-xs font-semibold whitespace-nowrap sm:text-base" aria-live="polite"><slot /></p>
    </div>
  </div>
</template>

<style scoped>
  .doce-sube {
    transform-box: fill-box;
  }
  @media (prefers-reduced-motion: no-preference) {
    .doce-sube {
      transition: transform 350ms cubic-bezier(0.2, 0.9, 0.25, 1);
    }
    .doce-barra {
      transition: background-color 120ms linear;
    }
    .doce-late {
      animation: late 900ms cubic-bezier(0.3, 0, 0.3, 1) 200ms 2;
    }
  }
  @keyframes late {
    0%,
    45%,
    100% {
      transform: scale(1);
    }
    15% {
      transform: scale(1.22);
    }
    30% {
      transform: scale(1.02);
    }
    38% {
      transform: scale(1.12);
    }
  }
</style>
