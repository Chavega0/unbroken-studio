<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  import { clearError, useHead } from '#imports'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Inline from '@/design-system/atoms/Inline.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Marca from '@/design-system/molecules/Marca.vue'
  import { Button } from '@/design-system/primitives/button'
  import CenteredShell from '@/design-system/templates/CenteredShell.vue'
  import { useTheme } from '@/design-system/theme/useTheme'
  import { askPageStatus, inBuilderPreview, requestBuild, requestFix, type PageStatus } from '@/lib/builder-preview'

  import type { NuxtError } from '#app'

  const props = defineProps<{ error: NuxtError }>()
  // app.vue does not render behind a fatal error, so the theme is applied here too.
  useTheme()
  const notFound = computed(() => props.error.statusCode === 404)
  // 503: CP Elements could not load (plugins/01.elements.client.ts); a reload fetches it again.
  const unavailable = computed(() => props.error.statusCode === 503)
  const reload = () => window.location.reload()
  const goHome = () => clearError({ redirect: '/' })

  // Builder wording shows only in the builder's preview; a member always gets the plain page.
  const preview = inBuilderPreview()
  const path = ref('')
  const status = ref<PageStatus | 'checking'>({ kind: 'unknown' })
  const requested = ref(false)
  // Nuxt keeps this page mounted from one error to the next (back, forward, a link on it), so
  // each new error reads its own path and asks again; an answer for an earlier path is dropped.
  watch(
    () => props.error,
    async () => {
      const current = window.location.pathname
      path.value = current
      requested.value = false
      if (!preview || !notFound.value) {
        status.value = { kind: 'unknown' }
        return
      }
      status.value = 'checking'
      const answer = await askPageStatus(current)
      if (path.value === current) status.value = answer
    },
    { immediate: true },
  )
  const ask = (send: () => void) => {
    send()
    requested.value = true
  }
  const askFix = () => {
    const reason = view.value.reason
    if (reason !== undefined) ask(() => requestFix(path.value, reason))
  }

  const view = computed(() => {
    if (unavailable.value) return { title: 'La página no cargó' }
    if (preview && !notFound.value)
      return { title: 'Esta página falló', fix: 'Pedir que se arregle', reason: 'error' as const }
    const page = status.value
    if (page === 'checking') return { title: '' }
    if (page.kind === 'planned')
      return { title: 'Esta página todavía no existe', detail: `${page.name} está entre los siguientes pasos.`, build: true }
    if (page.kind === 'unplanned')
      return {
        title: 'Esta liga no lleva a ningún lado',
        detail: 'No hay nada planeado para esta página.',
        fix: 'Pedir que se arregle la liga',
        reason: 'link' as const,
      }
    return { title: notFound.value ? 'Esta página no existe' : 'Algo falló' }
  })
  useHead({
    title: () => `${view.value.title || 'Un momento'} · Unbroken Studio`,
    htmlAttrs: { lang: 'es-MX' },
    meta: [{ name: 'robots', content: 'noindex' }, { name: 'theme-color', content: 'rgb(22, 22, 22)' }],
    link: [{ rel: 'icon', type: 'image/svg+xml', href: '/img/icono.svg' }],
  })
</script>

<template>
  <div class="bg-band text-band-foreground">
  <CenteredShell width="md" class="text-center">
    <Stack gap="lg" class="items-center">
      <Marca class="w-40" />
      <Heading v-if="view.title" :level="1">{{ view.title }}</Heading>
      <Text v-if="view.detail" size="lg" class="text-band-foreground/70">{{ view.detail }}</Text>
      <Text v-if="requested" class="text-band-foreground/70" role="status">Ya está en el chat. Presiona enviar para empezar.</Text>
      <Inline gap="sm" justify="center">
        <Button v-if="unavailable" variant="band" @click="reload">Volver a cargar</Button>
        <template v-else>
          <Button v-if="view.build" variant="band" @click="ask(() => requestBuild(path))">Hacer esta página</Button>
          <Button v-else-if="view.fix" variant="band" @click="askFix">{{ view.fix }}</Button>
          <Button :variant="view.build || view.fix ? 'band-outline' : 'band'" @click="goHome">Ir al inicio</Button>
        </template>
      </Inline>
    </Stack>
  </CenteredShell>
  </div>
</template>
