<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { CLASES, SEMANA, type ClaseSemanal } from '@/assets/estudio'
  import { DIAS, diaSemana, hoy, mayus, proximas, textoHora } from '@/assets/fechas'
  import { ToggleGroup, ToggleGroupItem } from '@/design-system/primitives/toggle-group'

  /** El horario de la semana. En celular, un día a la vez; en grande, toda la semana. */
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
  const elige = (x: unknown) => { if (typeof x === 'string' && x) elegido.value = x }
</script>

<template>
  <div>
    <div class="lg:hidden">
      <ToggleGroup type="single" :model-value="elegido" :spacing="1" class="grid w-full grid-cols-6 gap-1.5" aria-label="Día" @update:model-value="elige">
        <ToggleGroupItem
          v-for="d in SEIS"
          :key="d"
          :value="String(d)"
          :aria-label="mayus(DIAS[d - 1] ?? '')"
          class="bg-muted data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-12 w-full min-w-0 px-0 text-base font-semibold"
        >
          {{ mayus((DIAS[d - 1] ?? '').slice(0, 3)) }}
        </ToggleGroupItem>
      </ToggleGroup>
      <ul class="mt-4">
        <li v-for="c in delDia" :key="c.hora" class="border-border border-b">
          <NuxtLink v-if="ruta(c)" :to="ruta(c) ?? '/agenda'" class="grid grid-cols-[6.5rem_1fr_auto] items-baseline gap-3 py-4">
            <span class="font-heading text-lg font-extrabold tabular-nums">{{ textoHora(c.hora) }}</span>
            <span>{{ CLASES[c.tipo].nombre }}</span>
            <span class="font-semibold underline underline-offset-4">Apartar</span>
          </NuxtLink>
          <div v-else class="grid grid-cols-[6.5rem_1fr_auto] items-baseline gap-3 py-4">
            <span class="font-heading text-lg font-extrabold tabular-nums">{{ textoHora(c.hora) }}</span>
            <span>{{ CLASES[c.tipo].nombre }}</span>
            <span v-if="c.tipo === 'running'" class="text-muted-foreground">Con tu plan</span>
          </div>
        </li>
      </ul>
    </div>

    <table class="-mx-1.5 hidden w-[calc(100%+0.75rem)] table-fixed border-separate border-spacing-1.5 lg:table">
      <thead>
        <tr>
          <th class="w-28"><span class="sr-only">Hora</span></th>
          <th v-for="d in SEIS" :key="d" scope="col" class="px-4 pb-2 text-left font-semibold">{{ mayus(DIAS[d - 1] ?? '') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="h in horas" :key="h">
          <th scope="row" class="font-heading pr-4 text-left text-lg font-extrabold whitespace-nowrap tabular-nums">{{ textoHora(h) }}</th>
          <td v-for="d in SEIS" :key="d" class="p-0">
            <template v-for="c in [de(d, h)]" :key="h">
              <template v-if="c">
                <NuxtLink
                  v-if="ruta(c)"
                  :to="ruta(c) ?? '/agenda'"
                  class="hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground flex h-14 items-center rounded-md px-4 font-medium transition-colors"
                  :class="c.tipo === 'kids' ? 'ring-foreground ring-1 ring-inset' : 'bg-muted'"
                  :aria-label="`Apartar ${CLASES[c.tipo].nombre}, ${DIAS[d - 1]}, ${textoHora(h)}`"
                >
                  {{ CLASES[c.tipo].nombre }}
                </NuxtLink>
                <span v-else class="flex h-14 items-center rounded-md px-4 font-medium" :class="c.tipo === 'ubkn' ? 'bg-muted' : 'ring-foreground ring-1 ring-inset'">{{ CLASES[c.tipo].nombre }}</span>
              </template>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
