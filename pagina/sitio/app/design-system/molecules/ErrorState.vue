<script setup lang="ts">
  import { TriangleAlertIcon } from '@lucide/vue'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Icon from '@/design-system/atoms/Icon.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import { Button } from '@/design-system/primitives/button'

  /** Something failed to load. Shows the reason when there is one, and a retry when `retryable`. */
  withDefaults(defineProps<{ title: string; message?: string | null; retryable?: boolean; retryLabel?: string }>(), {
    message: null,
    retryable: true,
    retryLabel: 'Volver a intentar',
  })
  const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <Stack gap="sm" class="items-center rounded-lg px-6 py-12 text-center" role="alert">
    <Icon :icon="TriangleAlertIcon" size="lg" class="text-destructive" />
    <Heading :level="3" as="p">{{ title }}</Heading>
    <Text v-if="message" tone="muted" class="max-w-prose">{{ message }}</Text>
    <Button v-if="retryable" variant="outline" class="mt-2" @click="emit('retry')">{{ retryLabel }}</Button>
  </Stack>
</template>
