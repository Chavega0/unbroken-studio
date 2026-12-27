<script setup lang="ts">
  import { CircleAlertIcon } from '@lucide/vue'
  import { computed, useId } from 'vue'

  import Icon from '@/design-system/atoms/Icon.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Label } from '@/design-system/primitives/label'

  /**
   * A labelled form control with its hint and error. The slot receives `id` and `describedBy`:
   * put them on the control so the label, hint and error are announced with it.
   */
  const props = withDefaults(defineProps<{ label: string; description?: string; error?: string | null; id?: string }>(), {
    description: '',
    error: null,
    id: undefined,
  })

  const generated = useId()
  const controlId = computed(() => props.id ?? generated)
  const describedBy = computed(
    () => [props.description && `${controlId.value}-hint`, props.error && `${controlId.value}-error`].filter(Boolean).join(' ') || undefined
  )
</script>

<template>
  <Stack gap="sm">
    <Label :for="controlId">{{ label }}</Label>
    <slot :id="controlId" :described-by="describedBy" :invalid="!!error" />
    <Text v-if="description" :id="`${controlId}-hint`" size="sm" tone="muted">{{ description }}</Text>
    <Text v-if="error" :id="`${controlId}-error`" size="sm" tone="destructive" role="alert" class="flex items-start gap-2"><Icon :icon="CircleAlertIcon" class="mt-px" />{{ error }}</Text>
  </Stack>
</template>
