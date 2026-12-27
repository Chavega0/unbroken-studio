<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { toast } from 'vue-sonner'

  import { CLASES, type TipoClase } from '@/assets/estudio'
  import { DIAS, diaSemana, mayus, numero, textoCorto, textoDia, textoHora, textoLargo } from '@/assets/fechas'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Skeleton } from '@/design-system/primitives/skeleton'
  import { ToggleGroup, ToggleGroupItem } from '@/design-system/primitives/toggle-group'

  import { useCitas } from './citas'
  import CodigoPlan from './CodigoPlan.vue'
  import Liberar from './Liberar.vue'
  import { porQueNo, useLugares, type Lugar } from './lugares'
  import { usePlan } from './plan'
  import Recepcion from './Recepcion.vue'

  /**
   * Las clases de los próximos siete días. Quien visita o no ha probado llega de aquí a su clase de
   * prueba; quien tiene plan aparta y libera sus lugares.
   */
  const { signedIn, estado: estadoCitas, proximas, situacion, refresh, openCancellation } = useCitas()
  const { estado: estadoLugares, lugares, suyas, recarga, aparta, abreVentana } = useLugares(['ubkn', 'kids', 'running'])
  const plan = usePlan()
  const { abierto, cargando, vigentes, tiene } = plan

  const conDatos = computed(() => signedIn.value && (estadoLugares.value === 'listo' || estadoLugares.value === 'ventana'))
  const lista = computed<Lugar[]>(() => (conDatos.value ? lugares.value : suyas.map(clase => ({ clase, libre: true, calendario: '', hora: '' }))))
  const fechas = computed(() => [...new Set(lista.value.map(l => l.clase.fecha))])
  const elegido = ref('')
  const dia = computed(() => (fechas.value.includes(elegido.value) ? elegido.value : fechas.value[0] ?? ''))
  const delDia = computed(() => lista.value.filter(l => l.clase.fecha === dia.value))
  const eligeDia = (x: unknown) => { if (typeof x === 'string' && x) elegido.value = x }

  const kidsDe = (t: TipoClase) => t === 'kids'
  const esSocio = (t: TipoClase) => signedIn.value && (situacion(kidsDe(t)) === 'socio' || tiene(kidsDe(t)))
  const mia = (l: Lugar) => proximas.value.find(c => c.clave === l.clase.id)
  /** Quien todavía no prueba va a su clase de prueba con la hora ya elegida. */
  const prueba = (l: Lugar) =>
    l.clase.tipo !== 'running' && (!signedIn.value || situacion(kidsDe(l.clase.tipo)) === 'libre')
      ? { path: l.clase.tipo === 'kids' ? '/kids' : '/clase-de-prueba', query: { clase: l.clase.id }, hash: '#aparta' }
      : null

  const aviso = computed(() => {
    if (!signedIn.value || estadoCitas.value !== 'listo') return 'visita'
    if (esSocio('ubkn') || esSocio('kids')) return 'socio'
    return situacion(false)
  })
  const suClase = computed(() => proximas.value[0])
  const pideCodigo = ref(false)

  const ocupada = ref('')
  async function toma(l: Lugar) {
    if (estadoLugares.value === 'ventana') return abreVentana({ id: l.calendario })
    ocupada.value = l.clase.id
    try {
      await aparta(l)
      await refresh()
      toast(`Listo. Te esperamos el ${textoDia(l.clase.fecha)}, ${textoHora(l.clase.hora)}.`)
    } catch (e) {
      toast(porQueNo(e))
      recarga()
    } finally {
      ocupada.value = ''
    }
  }
</script>

<template>
  <div>
    <div v-if="aviso === 'apartada' && suClase" class="bg-muted mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl p-5 sm:px-8">
      <p class="text-lg">Tu clase de prueba es el <strong class="font-semibold">{{ textoLargo(suClase.fecha) }}, {{ textoHora(suClase.hora) }}</strong>.</p>
      <Button size="sm" as-child><NuxtLink :to="suClase.tipo === 'kids' ? '/kids#aparta' : '/clase-de-prueba#aparta'">Ver mi clase</NuxtLink></Button>
    </div>
    <div v-else-if="aviso === 'tomada' || aviso === 'no_llego'" class="bg-muted mb-8 rounded-xl p-5 sm:p-8">
      <Heading :level="3" as="h2">Para apartar más clases, elige tu plan</Heading>
      <template v-if="pideCodigo && !abierto"><div class="mt-3"><CodigoPlan :plan="plan" para="para encontrar tu plan" /></div></template>
      <template v-else-if="abierto && !cargando && !vigentes.length">
        <Text class="my-3">No encontramos un plan activo con tu correo. Si te inscribiste con otro o pagaste en recepción, lo revisamos contigo.</Text>
        <Recepcion mensaje="Hola, ya tengo plan en Unbroken Studio y quiero apartar mis clases desde la página." variante="outline" />
      </template>
      <Skeleton v-else-if="cargando" class="mt-4 h-13 w-60" />
      <div v-else class="mt-4 flex flex-wrap gap-3">
        <Button as-child><NuxtLink to="/planes">Ver planes</NuxtLink></Button>
        <Button variant="outline" @click="pideCodigo = true">Ya tengo plan</Button>
      </div>
    </div>

    <ToggleGroup type="single" :model-value="dia" :spacing="1" class="grid w-full gap-1.5 sm:gap-2" :style="{ gridTemplateColumns: `repeat(${Math.max(fechas.length, 1)}, minmax(0, 1fr))` }" aria-label="Día" @update:model-value="eligeDia">
      <ToggleGroupItem
        v-for="f in fechas"
        :key="f"
        :value="f"
        :aria-label="textoLargo(f)"
        class="bg-muted data-[state=on]:bg-primary data-[state=on]:text-primary-foreground h-17 w-full min-w-0 flex-col gap-0 px-0 text-base leading-tight font-normal sm:h-20"
      >
        <span class="text-sm sm:hidden">{{ textoCorto(f) }}</span><span class="hidden text-base sm:inline">{{ mayus(DIAS[diaSemana(f) - 1] ?? '') }}</span>
        <span class="font-heading text-xl font-extrabold tabular-nums">{{ numero(f) }}</span>
      </ToggleGroupItem>
    </ToggleGroup>

    <div v-if="signedIn && (estadoCitas === 'cargando' || estadoLugares === 'cargando')" class="mt-6 grid gap-3" role="status" aria-label="Cargando">
      <Skeleton v-for="n in 5" :key="n" class="h-16 w-full" />
    </div>
    <div v-else-if="signedIn && estadoLugares === 'cerrado' && aviso === 'socio'" class="mt-8">
      <Heading :level="3" as="p" class="mb-3">Aparta tus clases con nosotros</Heading>
      <Recepcion mensaje="Hola, quiero apartar mis clases de la semana." />
    </div>
    <ul v-else class="mt-4" :aria-label="`Clases del ${textoLargo(dia || '2027-01-04')}`">
      <li v-for="l in delDia" :key="l.clase.id" class="border-border grid grid-cols-[6rem_1fr_auto] items-center gap-x-3 border-b py-3.5 sm:grid-cols-[9rem_1fr_auto] sm:py-5">
        <span class="font-heading text-lg font-extrabold tabular-nums sm:text-2xl">{{ textoHora(l.clase.hora) }}</span>
        <span class="min-w-0"><span class="block font-semibold sm:text-lg">{{ CLASES[l.clase.tipo].nombre }}</span><span class="text-muted-foreground hidden text-[0.9375rem] sm:block">{{ CLASES[l.clase.tipo].nota }}</span></span>
        <span class="text-right">
          <template v-for="m in [mia(l)]" :key="l.clase.id">
            <span v-if="m" class="flex flex-col items-end"><strong class="font-semibold">Tu lugar</strong><Liberar :clase="m" :abre="openCancellation" @listo="refresh" /></span>
            <Button v-else-if="esSocio(l.clase.tipo) && l.libre" size="sm" :disabled="ocupada === l.clase.id" @click="toma(l)">Apartar</Button>
            <span v-else-if="!l.libre" class="text-muted-foreground">Llena</span>
            <Button v-else-if="prueba(l)" size="sm" as-child><NuxtLink :to="prueba(l) ?? '/clase-de-prueba'">Apartar</NuxtLink></Button>
            <span v-else class="text-muted-foreground">Con tu plan</span>
          </template>
        </span>
      </li>
    </ul>
  </div>
</template>
