<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { CLASES, SEMANA, type ClaseSemanal } from '@/assets/estudio'
  import { DIAS, diaSemana, hoy, mayus, proximas, textoHora } from '@/assets/fechas'
  import { ToggleGroup, ToggleGroupItem } from '@/design-system/primitives/toggle-group'

  /** El horario de la semana. En celular, un día a la vez; en grande, toda la semana. */
  withDefaults(defineProps<{ sobreNegro?: boolean }>(), { sobreNegro: false })
  const SEIS = [1, 2, 3, 4, 5, 6]
  const horas = [...new Set(SEMANA.map(c => c.hora))].sort()
  const de = (dia: number, hora: string) => SEMANA.find(c => c.dia === dia && c.hora === hora)
  const fechas = new Map(proximas().map(c => [`${c.dia} ${c.hora}`, c.id]))
  /** Cada clase lleva a apartarla. El running club es parte de los planes. */
  function ruta(c: ClaseSemanal) {
    const id = fechas.get(`${c.dia} ${c.hora}`)
    return !id || c.tipo === 'running' ? null : { path: c.tipo === 'kids' ? '/kids' : '/clase-de-prueba', query: { clase: id }, hash: '#aparta' }
  }

  const hoyEs = diaSemana(hoy())
  const elegido = ref(String(hoyEs > 6 ? 1 : hoyEs))
  const delDia = computed(() => SEMANA.filter(c => c.dia === Number(elegido.value)))
  /** UBKN 12 va lleno; Kids y el running club, con contorno. */
  const celda = (tipo: ClaseSemanal['tipo']) => (tipo === 'ubkn' ? 'semana-llena' : 'semana-contorno')
  const elige = (x: unknown) => { if (typeof x === 'string' && x) elegido.value = x }
</script>

<template>
  <div :class="sobreNegro ? 'semana-negra' : 'semana-clara'">
    <div class="lg:hidden">
      <ToggleGroup type="single" :model-value="elegido" :spacing="1" class="grid w-full grid-cols-6 gap-1.5" aria-label="Día" @update:model-value="elige">
        <ToggleGroupItem
          v-for="d in SEIS"
          :key="d"
          :value="String(d)"
          :aria-label="mayus(DIAS[d - 1] ?? '')"
          class="h-13 w-full min-w-0 px-0 text-base font-semibold"
          :class="sobreNegro ? 'bg-band-foreground/12 hover:bg-band-foreground/20 hover:text-band-foreground data-[state=on]:bg-band-foreground data-[state=on]:text-band' : 'bg-muted data-[state=on]:bg-primary data-[state=on]:text-primary-foreground'"
        >
          {{ mayus((DIAS[d - 1] ?? '').slice(0, 3)) }}
        </ToggleGroupItem>
      </ToggleGroup>
      <ul class="mt-4">
        <li v-for="c in delDia" :key="c.hora" class="border-b" :class="sobreNegro ? 'border-band-foreground/20' : 'border-border'">
          <NuxtLink v-if="ruta(c)" :to="ruta(c) ?? '/agenda'" class="grid grid-cols-[7.5rem_1fr_auto] items-baseline gap-3 py-5">
            <span class="font-heading text-2xl font-extrabold tracking-tight tabular-nums">{{ textoHora(c.hora) }}</span>
            <span class="text-lg">{{ CLASES[c.tipo].nombre }}</span>
            <span class="font-semibold underline underline-offset-4">Apartar</span>
          </NuxtLink>
          <div v-else class="grid grid-cols-[7.5rem_1fr_auto] items-baseline gap-3 py-5">
            <span class="font-heading text-2xl font-extrabold tracking-tight tabular-nums">{{ textoHora(c.hora) }}</span>
            <span class="text-lg">{{ CLASES[c.tipo].nombre }}</span>
            <span v-if="c.tipo === 'running'" class="opacity-75">Con tu plan</span>
          </div>
        </li>
      </ul>
    </div>

    <table class="-mx-1.5 hidden w-[calc(100%+0.75rem)] table-fixed border-separate border-spacing-1.5 lg:table">
      <thead>
        <tr>
          <th class="w-28"><span class="sr-only">Hora</span></th>
          <th v-for="d in SEIS" :key="d" scope="col" class="font-heading px-4 pb-3 text-left text-lg font-extrabold tracking-tight">{{ mayus(DIAS[d - 1] ?? '') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="h in horas" :key="h">
          <th scope="row" class="font-heading pr-4 text-left text-xl font-extrabold tracking-tight whitespace-nowrap tabular-nums">{{ textoHora(h) }}</th>
          <td v-for="d in SEIS" :key="d" class="p-0">
            <template v-for="c in [de(d, h)]" :key="h">
              <template v-if="c">
                <NuxtLink
                  v-if="ruta(c)"
                  :to="ruta(c) ?? '/agenda'"
                  class="flex h-16 items-center rounded-md px-4 text-lg font-semibold transition-colors"
                  :class="celda(c.tipo)"
                  :aria-label="`Apartar ${CLASES[c.tipo].nombre}, ${DIAS[d - 1]}, ${textoHora(h)}`"
                >
                  {{ CLASES[c.tipo].nombre }}
                </NuxtLink>
                <span v-else class="flex h-16 items-center rounded-md px-4 text-lg font-semibold" :class="celda(c.tipo)">{{ CLASES[c.tipo].nombre }}</span>
              </template>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
  .semana-clara {
    --llena: var(--band);
    --texto: var(--band-foreground);
  }
  .semana-negra {
    --llena: var(--band-foreground);
    --texto: var(--band);
  }
  .semana-llena {
    background: var(--llena);
    color: var(--texto);
  }
  .semana-contorno {
    box-shadow: inset 0 0 0 1.5px var(--llena);
  }
  a.semana-llena:hover,
  a.semana-llena:focus-visible {
    background: color-mix(in srgb, var(--llena) 80%, var(--texto));
  }
  a.semana-contorno:hover,
  a.semana-contorno:focus-visible {
    background: var(--llena);
    color: var(--texto);
  }
</style>
