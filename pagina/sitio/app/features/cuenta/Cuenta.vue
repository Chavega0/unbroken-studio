<script setup lang="ts">
  import { useMember } from '@ghl/clientportal-elements/clientportal'
  import { computed } from 'vue'

  import { primerNombre } from '@/assets/fechas'
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import ErrorState from '@/design-system/molecules/ErrorState.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Skeleton } from '@/design-system/primitives/skeleton'
  import { signInPath, signUpPath } from '@/lib/clientportal'

  import Avance from './Avance.vue'
  import { useCitas } from './citas'
  import MiPlan from './MiPlan.vue'
  import MisClases from './MisClases.vue'
  import MisDatos from './MisDatos.vue'

  const { member } = useMember()
  const { estado, clases, proximas, de, situacion, carga, refresh, openCancellation } = useCitas()
  const nombre = computed(() => primerNombre(member.value?.name ?? ''))
  const deKids = computed(() => de(true))
  const propias = computed(() => de(false))
  const nueva = computed(() => !clases.value.length)
  const socio = computed(() => situacion(false) === 'socio' || situacion(true) === 'socio')
</script>

<template>
  <Section tone="band" class="pt-12 pb-14 sm:pt-20 sm:pb-20">
    <Container>
      <template v-if="estado === 'visita'">
        <Heading :level="1">Tu cuenta</Heading>
        <Text size="xl" class="text-band-foreground/80 mt-5">Tus clases, tus HITs, tus corazones y tu plan.</Text>
        <div class="mt-8 flex flex-wrap gap-3">
          <Button variant="band" size="lg" as-child><NuxtLink :to="signInPath('/cuenta')">Entrar</NuxtLink></Button>
          <Button variant="band-outline" size="lg" as-child><NuxtLink :to="signUpPath('/cuenta')">Crear mi cuenta</NuxtLink></Button>
        </div>
      </template>
      <template v-else>
        <Heading :level="1">{{ nombre ? `Hola, ${nombre}.` : 'Tu cuenta' }}</Heading>
        <div v-if="estado === 'cargando'" class="mt-10 grid gap-4 sm:grid-cols-2" role="status" aria-label="Cargando"><Skeleton class="h-24 opacity-20" /><Skeleton class="h-24 opacity-20" /></div>
        <div v-else-if="estado === 'listo'" class="mt-10 grid gap-12">
          <Avance v-if="propias.length || !deKids.length" :clases="propias" :titulo="deKids.length ? 'Tus clases' : ''" />
          <Avance v-if="deKids.length" :clases="deKids" kids titulo="Kids" />
        </div>
      </template>
    </Container>
  </Section>
  <Section v-if="estado !== 'visita'" space="lg">
    <Container class="grid gap-16 lg:grid-cols-2 lg:gap-x-20">
      <section>
        <Heading :level="2" class="mb-6">Tus próximas clases</Heading>
        <Skeleton v-if="estado === 'cargando'" class="h-32 w-full" />
        <ErrorState v-else-if="estado === 'error'" title="No pudimos ver tus clases" message="Revisa tu conexión." @retry="carga" />
        <MisClases v-else :proximas="proximas" :clases="clases" :nueva="nueva" :abre="openCancellation" @cambio="refresh" />
      </section>
      <section>
        <Heading :level="2" class="mb-6">Tu plan</Heading>
        <MiPlan :socio="socio" />
      </section>
      <section class="lg:col-span-2 lg:max-w-xl">
        <Heading :level="2" class="mb-6">Tus datos</Heading>
        <MisDatos />
      </section>
    </Container>
  </Section>
</template>
