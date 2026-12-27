<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  import { textoCorto, textoHora, textoLargo, numero, type ClaseConFecha } from '@/assets/fechas'
  import { ToggleGroup, ToggleGroupItem } from '@/design-system/primitives/toggle-group'

  /** Primero el día y luego la hora. */
  const props = defineProps<{ opciones: readonly { readonly clase: ClaseConFecha; readonly libre: boolean }[] }>()
  const elegida = defineModel<string>({ required: true })

  const fechas = computed(() => [...new Set(props.opciones.map(o => o.clase.fecha))])
  const conLugar = (f: string) => props.opciones.some(o => o.clase.fecha === f && o.libre)
  const dia = ref('')
  watch([fechas, elegida], () => {
    const suya = elegida.value.slice(0, 10)
    if (fechas.value.includes(suya)) dia.value = suya
    else if (!fechas.value.includes(dia.value)) dia.value = fechas.value.find(conLugar) ?? fechas.value[0] ?? ''
  }, { immediate: true })
  const horas = computed(() => props.opciones.filter(o => o.clase.fecha === dia.value))

  const eligeDia = (x: unknown) => {
    if (typeof x !== 'string' || !x || x === dia.value) return
    // Al cambiar de día se conserva la hora, si también la hay.
    const misma = props.opciones.find(o => o.libre && o.clase.fecha === x && o.clase.hora === elegida.value.slice(11))
    dia.value = x
    elegida.value = misma?.clase.id ?? ''
  }
  const eligeHora = (x: unknown) => { if (typeof x === 'string' && x) elegida.value = x }
</script>

<template>
  <div class="grid gap-5">
    <ToggleGroup type="single" :model-value="dia" :spacing="1" class="grid w-full gap-1.5" :style="{ gridTemplateColumns: `repeat(${Math.max(fechas.length, 1)}, minmax(0, 1fr))` }" aria-label="Día" @update:model-value="eligeDia">
      <ToggleGroupItem
        v-for="f in fechas"
        :key="f"
        :value="f"
        :aria-label="textoLargo(f)"
        class="bg-muted data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-16 w-full min-w-0 flex-col gap-0 px-0 text-base leading-tight font-normal"
      >
        <span class="text-sm">{{ textoCorto(f) }}</span>
        <span class="text-lg font-semibold tabular-nums">{{ numero(f) }}</span>
      </ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup type="single" :model-value="elegida" :spacing="1" class="grid w-full grid-cols-2 gap-2 sm:grid-cols-3" :aria-label="`Hora del ${textoLargo(dia || fechas[0] || '2027-01-04')}`" @update:model-value="eligeHora">
      <ToggleGroupItem
        v-for="o in horas"
        :key="o.clase.id"
        :value="o.clase.id"
        :disabled="!o.libre"
        class="ring-input data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:ring-primary h-14 w-full min-w-0 flex-col gap-0 px-2 text-base leading-tight font-semibold tabular-nums ring-1 ring-inset"
      >
        {{ textoHora(o.clase.hora) }}<span v-if="!o.libre" class="text-sm font-normal">Llena</span>
      </ToggleGroupItem>
    </ToggleGroup>
  </div>
</template>
