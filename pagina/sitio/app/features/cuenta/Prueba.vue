<script setup lang="ts">
  import { useSocialLinks } from '@ghl/clientportal-elements/account'
  import { useMember } from '@ghl/clientportal-elements/clientportal'
  import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
  import { toast } from 'vue-sonner'

  import { navigateTo, useRoute } from '#imports'

  import { APERTURA, BOTON, HAY_FECHA, METAS } from '@/assets/estudio'
  import { telefono, textoDia, textoHora } from '@/assets/fechas'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import ErrorState from '@/design-system/molecules/ErrorState.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { Skeleton } from '@/design-system/primitives/skeleton'
  import { ToggleGroup, ToggleGroupItem } from '@/design-system/primitives/toggle-group'
  import { signUpPath } from '@/lib/clientportal'

  import { useCitas } from './citas'
  import ClaseApartada from './ClaseApartada.vue'
  import ElegirClase from './ElegirClase.vue'
  import { porQueNo, useLugares } from './lugares'
  import Recepcion from './Recepcion.vue'

  /**
   * La clase de prueba, de principio a fin. Quien visita elige su clase y crea su cuenta; al volver
   * deja su WhatsApp y queda apartada. Hay una por persona, así que quien ya la usó ve otra cosa.
   */
  const props = withDefaults(defineProps<{ kids?: boolean }>(), { kids: false })
  const route = useRoute()
  const { signedIn, member } = useMember()
  const { socials, saveSocialLinks } = useSocialLinks()
  const { estado: estadoCitas, de, situacion, carga, refresh, openCancellation } = useCitas()
  const { estado: estadoLugares, lugares, suyas, recarga, aparta, abreVentana } = useLugares(props.kids ? ['kids'] : ['ubkn'])

  const elegida = ref(typeof route.query.clase === 'string' ? route.query.clase : '')
  const opciones = computed(() => (signedIn.value && estadoLugares.value !== 'cargando' ? lugares.value : suyas.map(clase => ({ clase, libre: true }))))
  const opcion = computed(() => opciones.value.find(o => o.clase.id === elegida.value && o.libre))
  const sinLugar = computed(() => opciones.value.length > 0 && opciones.value.every(o => !o.libre))
  const como = computed(() => situacion(props.kids))
  const suya = computed(() => de(props.kids).at(-1))

  const tel = ref('')
  const meta = ref('')
  const errorTel = ref<string | null>(null)
  const errorClase = ref('')
  const enviando = ref(false)
  watch(socials, s => { if (s?.phone && !tel.value) tel.value = s.phone }, { immediate: true })
  const eligeMeta = (x: unknown) => { meta.value = typeof x === 'string' ? x : '' }

  const etiqueta = computed(() => {
    const quien = props.kids ? 'su lugar' : 'mi lugar'
    return opcion.value ? `Apartar ${textoDia(opcion.value.clase.fecha)}, ${textoHora(opcion.value.clase.hora)}` : `Apartar ${quien}`
  })

  async function manda() {
    errorClase.value = opcion.value ? '' : 'Elige tu hora.'
    if (!signedIn.value) {
      if (opcion.value) await navigateTo(signUpPath(`${route.path}?clase=${opcion.value.clase.id}#aparta`))
      return
    }
    const l = lugares.value.find(x => x.clase.id === elegida.value && x.libre)
    // La ventana de Go High Level pide sus propios datos.
    if (l && estadoLugares.value === 'ventana') return abreVentana({ id: l.calendario })
    const numeroBien = telefono(tel.value)
    errorTel.value = numeroBien ? null : 'Escribe tus diez dígitos. Si tu número es de otro país, empieza con + y la lada.'
    if (!l || !numeroBien) return
    enviando.value = true
    try {
      await aparta(l, [props.kids ? 'Clase de prueba de Kids.' : 'Clase de prueba.', `WhatsApp: ${numeroBien}.`, meta.value ? `Meta: ${meta.value}.` : ''].filter(Boolean).join(' '))
      // El número también queda en su perfil. Si no se puede, ya va escrito en la reserva.
      if (numeroBien.startsWith('+52')) void saveSocialLinks({ phoneCountry: 'MX', phone: numeroBien.slice(3), phoneVisible: false }).catch(() => undefined)
      await refresh()
      await nextTick()
      tarjeta.value?.scrollIntoView({ block: 'center' })
    } catch (e) {
      toast(porQueNo(e))
      recarga()
    } finally {
      enviando.value = false
    }
  }

  const tarjeta = useTemplateRef<HTMLElement>('tarjeta')
  // Quien regresa de crear su cuenta vuelve justo a donde iba.
  watch(estadoCitas, async e => {
    if (e === 'cargando' || !route.query.clase) return
    await nextTick()
    tarjeta.value?.scrollIntoView({ block: 'start' })
  }, { immediate: true, flush: 'post' })
</script>

<template>
  <div id="aparta" ref="tarjeta" class="bg-card text-card-foreground scroll-mt-24 rounded-xl p-5 sm:p-8">
    <div v-if="estadoCitas === 'cargando' || (HAY_FECHA && signedIn && como === 'libre' && estadoLugares === 'cargando')" class="grid gap-4" role="status" aria-label="Cargando">
      <Skeleton class="h-8 w-2/3" /><Skeleton class="h-16 w-full" /><Skeleton class="h-14 w-full" /><Skeleton class="h-14 w-full" />
    </div>

    <ErrorState v-else-if="estadoCitas === 'error'" title="No pudimos ver tus clases" message="Revisa tu conexión." @retry="carga" />

    <ClaseApartada v-else-if="como === 'apartada' && suya" :clase="suya" :kids="kids" :abre="openCancellation" @libre="refresh" />

    <div v-else-if="como === 'socio'">
      <Heading :level="2">{{ kids ? 'Ya es parte de Kids' : 'Ya eres parte' }}</Heading>
      <Text class="mt-3">{{ kids ? 'Aparta sus clases de la semana en la agenda.' : 'Aparta tus clases de la semana en la agenda.' }}</Text>
      <Button class="mt-6" as-child><NuxtLink to="/agenda">Ir a la agenda</NuxtLink></Button>
    </div>

    <div v-else-if="como === 'tomada'">
      <Heading :level="2">{{ kids ? 'Ya tomó su clase de prueba' : 'Ya tomaste tu clase de prueba' }}</Heading>
      <Text class="mt-3">El siguiente paso es elegir {{ kids ? 'su' : 'tu' }} plan.</Text>
      <div class="mt-6 flex flex-wrap gap-3">
        <Button as-child><NuxtLink :to="kids ? '/planes#kids' : '/planes'">Ver planes</NuxtLink></Button>
        <Button variant="outline" as-child><NuxtLink to="/agenda">Ya tengo plan</NuxtLink></Button>
      </div>
    </div>

    <div v-else-if="como === 'no_llego'">
      <Heading :level="2">{{ kids ? 'Los esperamos otro día' : 'Te esperamos otro día' }}</Heading>
      <Text class="mt-3 mb-6">A todos se nos cruza algo. Te apartamos otra clase.</Text>
      <Recepcion :mensaje="`Hola, soy ${member?.name ?? ''}. No pude llegar a mi clase de prueba y quiero otro día.`" />
    </div>

    <div v-else-if="!HAY_FECHA">
      <Heading :level="2" class="text-2xl sm:text-3xl">{{ signedIn ? 'Tu cuenta está lista' : APERTURA }}</Heading>
      <Text class="mt-3 text-lg">{{ signedIn ? `${APERTURA}. ` : kids ? 'Crea tu cuenta de mamá, papá o tutor. ' : 'Crea tu cuenta. ' }}En cuanto se pueda apartar, aquí eliges {{ kids ? 'su día y su hora' : 'tu día y tu hora' }}.</Text>
      <Button size="lg" class="mt-6 w-full" as-child>
        <NuxtLink v-if="signedIn" to="/agenda">{{ BOTON.agenda }}</NuxtLink>
        <NuxtLink v-else :to="signUpPath(`${route.path}#aparta`)">Crear mi cuenta</NuxtLink>
      </Button>
      <Text v-if="!signedIn" size="sm" tone="muted" class="mt-3">Es gratis. Pide nombre, correo y contraseña.</Text>
    </div>

    <div v-else-if="signedIn && (estadoLugares === 'cerrado' || estadoLugares === 'error')">
      <template v-if="estadoLugares === 'error'"><ErrorState title="No pudimos ver los horarios" message="Revisa tu conexión." @retry="recarga" /></template>
      <template v-else>
        <Heading :level="2">Aparta {{ kids ? 'su' : 'tu' }} clase con nosotros</Heading>
        <div class="mt-4"><Recepcion :mensaje="`Hola, soy ${member?.name ?? ''}. Quiero tomar mi clase de prueba en Unbroken Studio.`" /></div>
      </template>
    </div>

    <div v-else-if="sinLugar">
      <Heading :level="2">Esta semana ya se llenó</Heading>
      <Text class="mt-3 mb-6">Cada mañana se abre un día más. Vuelve mañana o te apartamos nosotros.</Text>
      <Recepcion :mensaje="`Hola, soy ${member?.name ?? ''}. Quiero mi clase de prueba y esta semana ya está llena.`" />
    </div>

    <form v-else class="grid gap-6" novalidate @submit.prevent="manda">
      <div>
        <Heading :level="2" class="text-2xl sm:text-3xl">{{ kids ? 'Elige su día y su hora' : 'Elige tu día y tu hora' }}</Heading>
        <Text tone="muted" class="mt-1">{{ kids ? 'Es gratis y hay una clase de prueba por persona.' : 'Es gratis y hay una por persona.' }}</Text>
      </div>
      <ElegirClase v-if="opciones.length" v-model="elegida" :opciones="opciones" />
      <template v-if="signedIn && estadoLugares !== 'ventana'">
        <FormField v-slot="{ id, describedBy, invalid }" label="Tu WhatsApp" description="Para avisarte de tu clase." :error="errorTel">
          <Input :id="id" v-model="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="55 1234 5678" :aria-describedby="describedBy" :aria-invalid="invalid" />
        </FormField>
        <fieldset v-if="!kids">
          <legend class="text-[0.9375rem] font-semibold">¿Qué buscas? <span class="text-muted-foreground font-normal">Si quieres, elige una.</span></legend>
          <ToggleGroup type="single" :model-value="meta" :spacing="1" class="mt-2 flex w-full flex-wrap gap-2" aria-label="Tu meta" @update:model-value="eligeMeta">
            <ToggleGroupItem v-for="m in METAS" :key="m" :value="m" class="ring-input data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:ring-primary h-11 rounded-full px-4 text-[0.9375rem] font-medium ring-1 ring-inset">{{ m }}</ToggleGroupItem>
          </ToggleGroup>
        </fieldset>
      </template>
      <div>
        <Text v-if="errorClase && !opcion" size="sm" tone="destructive" role="alert" class="mb-3">{{ errorClase }}</Text>
        <Button type="submit" size="lg" class="w-full" :disabled="enviando">{{ enviando ? 'Apartando…' : etiqueta }}</Button>
        <Text v-if="!signedIn" size="sm" tone="muted" class="mt-3">
          {{ kids ? 'Sigue crear la cuenta de mamá, papá o tutor.' : 'Sigue crear tu cuenta con nombre, correo y contraseña.' }}
        </Text>
        <Text v-else-if="estadoLugares === 'ventana'" size="sm" tone="muted" class="mt-3">Se abre la ventana de reservas. {{ opcion ? `Elige ahí ${textoDia(opcion.clase.fecha)}, ${textoHora(opcion.clase.hora)}.` : 'Ahí confirmas tu clase.' }}</Text>
      </div>
    </form>
  </div>
</template>
