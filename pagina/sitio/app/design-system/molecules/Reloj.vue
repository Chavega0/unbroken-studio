<script setup lang="ts">
  import { useId } from 'vue'

  /** La hora de clase como un reloj de doce partes: una por HIT. Al completar las doce, el corazón queda lleno. */
  defineProps<{ van: number }>()
  const id = useId()
  const CORAZON = 'M12 20.5 4.2 12.6a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z'
</script>

<template>
  <div class="relative aspect-square" role="img" aria-label="Doce HITs en 60 minutos llenan un corazón">
    <svg viewBox="0 0 400 400" class="size-full" aria-hidden="true">
      <g transform="rotate(-90 200 200)" fill="none" stroke-width="30">
        <circle
          v-for="n in 12"
          :key="n"
          cx="200"
          cy="200"
          r="182"
          pathLength="360"
          stroke-dasharray="26 334"
          :stroke-dashoffset="-((n - 1) * 30 + 2)"
          class="reloj-parte"
          :class="n <= van ? 'stroke-band-foreground' : 'stroke-band-foreground/15'"
        />
      </g>
      <g transform="translate(74 76) scale(10.5)">
        <clipPath :id="id"><path :d="CORAZON" /></clipPath>
        <g :clip-path="`url(#${id})`"><rect x="0" y="4" width="24" height="17" class="fill-heart reloj-sube" :style="{ transform: `translateY(${100 - (van / 12) * 100}%)` }" /></g>
        <path :d="CORAZON" fill="none" stroke-width="0.42" stroke-linejoin="round" :class="van === 12 ? 'stroke-heart' : 'stroke-band-foreground/45'" />
      </g>
    </svg>
    <p class="font-heading absolute inset-0 flex flex-col items-center justify-center pb-[2%] leading-none font-extrabold tracking-tight tabular-nums" aria-hidden="true">
      <span class="text-[clamp(4rem,19cqw,7.5rem)]">{{ van }}</span>
      <span class="mt-1 text-lg sm:text-2xl">{{ van === 1 ? 'HIT' : 'HITs' }}</span>
    </p>
  </div>
</template>

<style scoped>
  .reloj-sube {
    transform-box: fill-box;
  }
  @media (prefers-reduced-motion: no-preference) {
    .reloj-parte {
      transition: stroke 160ms linear;
    }
    .reloj-sube {
      transition: transform 450ms cubic-bezier(0.2, 0.9, 0.25, 1);
    }
  }
</style>
