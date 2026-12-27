<script setup lang="ts">
  import { HAY_CUENTAS, PLANES, type ClavePlan } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'

  import Titulo from './Titulo.vue'

  const ORDEN: readonly ClavePlan[] = ['comercial', '2x1', 'kids']
  const elite = PLANES.elite
</script>

<template>
  <Section class="py-20 sm:py-32">
    <Container>
      <Titulo titulo="Planes">
        <Button size="lg" class="w-full sm:w-auto" as-child><NuxtLink to="/planes">{{ HAY_CUENTAS ? 'Inscríbete' : 'Ver planes' }}</NuxtLink></Button>
      </Titulo>

      <div class="mt-10 grid gap-x-12 gap-y-4 sm:mt-14 lg:grid-cols-[1fr_1.25fr]">
        <NuxtLink :to="{ path: '/planes', hash: '#elite' }" class="bg-band text-band-foreground group flex flex-col justify-between rounded-2xl p-6 sm:p-9">
          <div class="flex items-start justify-between gap-6">
            <h3 class="font-heading text-3xl font-extrabold tracking-tight underline-offset-4 group-hover:underline sm:text-4xl">{{ elite.nombre }}</h3>
            <p class="text-right"><span class="font-heading block text-5xl leading-none font-extrabold tracking-[-0.04em] tabular-nums sm:text-6xl">{{ elite.precio }}</span><span class="text-band-foreground/75 mt-2 block">{{ elite.cada }}</span></p>
          </div>
          <div class="mt-12 lg:mt-14">
            <!-- Doce meses: diez que se pagan y dos que no. -->
            <div class="grid h-24 grid-cols-12 gap-[2.2%] sm:h-32 lg:h-40" aria-hidden="true">
              <div v-for="n in 12" :key="n" class="grid grid-rows-[41fr_28fr_37fr]">
                <span :class="n <= 10 ? 'bg-band-foreground' : 'ring-band-foreground/60 ring-1 ring-inset'" /><span /><span :class="n <= 10 ? 'bg-band-foreground' : 'ring-band-foreground/60 ring-1 ring-inset'" />
              </div>
            </div>
            <p class="mt-6 text-xl font-semibold">{{ elite.resumen }}</p>
            <p class="text-band-foreground/75 mt-1">{{ elite.alEntrar }}</p>
          </div>
        </NuxtLink>

        <ul class="border-foreground border-t-2 lg:self-stretch">
          <li v-for="p in ORDEN.map(c => PLANES[c])" :key="p.clave" class="border-border border-b lg:h-1/3">
            <NuxtLink :to="{ path: '/planes', hash: `#${p.clave}` }" class="plan group relative isolate grid h-full grid-cols-[1fr_auto] content-center items-baseline gap-x-6 gap-y-1 py-7 sm:py-9">
              <span class="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{{ p.nombre }}</span>
              <span class="font-heading text-right text-4xl font-extrabold tracking-[-0.04em] tabular-nums sm:text-6xl">{{ p.precio }}</span>
              <span class="plan-nota max-w-[30ch] text-lg">{{ p.resumen }}</span>
              <span class="plan-nota max-w-[12ch] text-right sm:max-w-none">{{ p.cada }}</span>
            </NuxtLink>
          </li>
        </ul>
      </div>
    </Container>
  </Section>
</template>

<style scoped>
  .plan-nota {
    color: var(--muted-foreground);
  }
  /* Al pasar por encima, el renglón se pinta de negro de lado a lado. */
  .plan::before {
    content: '';
    position: absolute;
    inset: 0 -1.25rem;
    z-index: -1;
    border-radius: 0.75rem;
    background: var(--band);
    transform: scaleX(0);
    transform-origin: 0 50%;
    opacity: 0;
  }
  @media (hover: hover) {
    .plan:hover,
    .plan:focus-visible {
      color: var(--band-foreground);
    }
    .plan:hover .plan-nota,
    .plan:focus-visible .plan-nota {
      color: color-mix(in srgb, var(--band-foreground) 75%, var(--band));
    }
    .plan:hover::before,
    .plan:focus-visible::before {
      transform: none;
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .plan,
    .plan-nota {
      transition: color 160ms linear;
    }
    .plan::before {
      transition:
        transform 320ms cubic-bezier(0.2, 0.9, 0.25, 1),
        opacity 120ms linear;
    }
  }
</style>
