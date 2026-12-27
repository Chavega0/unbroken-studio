<script setup lang="ts">
  import { CheckIcon } from '@lucide/vue'

  import { HAY_CUENTAS, type Plan } from '@/assets/estudio'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Icon from '@/design-system/atoms/Icon.vue'

  import BotonPlan from './BotonPlan.vue'

  withDefaults(defineProps<{ plan: Plan; negro?: boolean }>(), { negro: false })
</script>

<template>
  <article
    :id="plan.clave"
    class="grid gap-x-12 gap-y-7 sm:grid-cols-[1.2fr_1fr] lg:grid-cols-[1.1fr_1fr_18rem]"
    :class="negro ? 'bg-band text-band-foreground rounded-xl px-5 py-9 sm:px-10 sm:py-12' : 'border-border border-b py-10 last:border-b-0 sm:py-12'"
  >
    <div>
      <Heading :level="2">{{ plan.nombre }}</Heading>
      <p class="mt-2 text-lg">{{ plan.resumen }}</p>
    </div>
    <div class="lg:order-last">
      <p><span class="font-heading text-4xl leading-none font-extrabold tracking-tight tabular-nums">{{ plan.precio }}</span> <span class="ml-1">{{ plan.cada }}</span></p>
      <p class="mt-3 text-[0.9375rem] leading-normal" :class="negro ? 'text-band-foreground/75' : 'text-muted-foreground'">{{ plan.alEntrar }}</p>
      <div v-if="HAY_CUENTAS && plan.liga" class="mt-6"><BotonPlan :plan="plan.clave" :negro="negro" /></div>
    </div>
    <ul class="grid content-start gap-2.5 sm:col-span-2 sm:grid-cols-2 sm:gap-x-12 lg:col-span-1 lg:grid-cols-1">
      <li v-for="x in plan.incluye" :key="x" class="flex gap-3"><Icon :icon="CheckIcon" class="mt-0.5" />{{ x }}</li>
    </ul>
  </article>
</template>
