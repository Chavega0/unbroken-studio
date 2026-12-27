<script setup lang="ts">
  import { LogInIcon } from '@lucide/vue'
  import { computed, inject } from 'vue'

  import { useRoute } from '#imports'

  import EmptyState from '@/design-system/molecules/EmptyState.vue'
  import ErrorState from '@/design-system/molecules/ErrorState.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Skeleton } from '@/design-system/primitives/skeleton'
  import { signInPath } from '@/lib/clientportal'
  import { SIGNED_IN } from '@/lib/session'

  import type { AsyncStatus } from '@/design-system/types'

  /**
   * One place that draws every state of loaded data, so no screen is ever blank, stuck or a dead
   * end. Pass an Element's `status` and `error`, and its `refresh` as `@retry` to offer a retry
   * (without one, the error has no retry button). Data that failed while nobody is signed in asks
   * the visitor to sign in instead (`signInPath`, back to this page after): member-only data cannot
   * load for a visitor. Slots: `default`
   * (ready), and optional `loading`, `empty`, `error` and `signed-out` to replace the standard ones.
   */
  const props = withDefaults(
    defineProps<{
      status: AsyncStatus
      error?: string | null
      emptyTitle?: string
      emptyDescription?: string
      errorTitle?: string
      signInTitle?: string
      signInDescription?: string
      signInLabel?: string
      skeletonRows?: number
      onRetry?: () => void
    }>(),
    {
      error: null,
      emptyTitle: 'Todavía no hay nada aquí',
      emptyDescription: '',
      errorTitle: 'No se pudo cargar',
      signInTitle: 'Entra a tu cuenta',
      signInDescription: 'Aquí ves tus clases, tus HITs y tu plan.',
      signInLabel: 'Entrar',
      skeletonRows: 3,
    }
  )

  const signedIn = inject(SIGNED_IN, null)
  const route = useRoute()
  const signInHref = computed(() => signInPath(route.fullPath))
  const shown = computed(() => (props.status === 'error' && signedIn?.value === false ? 'signed-out' : props.status))
</script>

<template>
  <div :aria-busy="status === 'loading'">
    <slot v-if="shown === 'loading'" name="loading">
      <div class="flex flex-col gap-3" role="status">
        <Skeleton v-for="row in skeletonRows" :key="row" class="h-16 w-full" />
      </div>
    </slot>
    <slot v-else-if="shown === 'signed-out'" name="signed-out">
      <EmptyState :title="signInTitle" :description="signInDescription" :icon="LogInIcon">
        <template #actions>
          <Button as-child>
            <NuxtLink :to="signInHref">{{ signInLabel }}</NuxtLink>
          </Button>
        </template>
      </EmptyState>
    </slot>
    <slot v-else-if="shown === 'error'" name="error" :error="error">
      <ErrorState :title="errorTitle" :message="error" :retryable="onRetry !== undefined" @retry="onRetry?.()" />
    </slot>
    <slot v-else-if="shown === 'empty'" name="empty">
      <EmptyState :title="emptyTitle" :description="emptyDescription" />
    </slot>
    <slot v-else />
  </div>
</template>
