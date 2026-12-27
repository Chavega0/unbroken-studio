<script setup lang="ts">
  import type { Component } from 'vue'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Icon from '@/design-system/atoms/Icon.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'

  /** What a screen shows when there is nothing yet: what is missing, and what to do (`actions` slot). */
  withDefaults(defineProps<{ title: string; description?: string; icon?: Component | null }>(), { description: '', icon: null })
</script>

<template>
  <Stack gap="sm" class="bg-muted items-center rounded-xl px-6 py-12 text-center">
    <Icon v-if="icon" :icon="icon" size="lg" class="text-muted-foreground" />
    <Heading :level="3" as="p">{{ title }}</Heading>
    <Text v-if="description" tone="muted" class="max-w-prose">{{ description }}</Text>
    <div v-if="$slots.actions" class="mt-2"><slot name="actions" /></div>
  </Stack>
</template>
