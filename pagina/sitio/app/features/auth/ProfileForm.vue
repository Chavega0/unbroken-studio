<script setup lang="ts">
  import { computed, ref, watch } from 'vue'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { useProfileConfirmation, type SignInOutcome } from '@ghl/clientportal-elements/clientportal'

  import { failureOf } from './auth'


  /** The last step of the portal's account migration (`confirmProfile`): the member confirms their name, profile link and headline. */
  const emit = defineEmits<{ done: [outcome: SignInOutcome] }>()

  const profile = useProfileConfirmation()
  const name = ref('')
  const slug = ref('')
  const title = ref('')
  const failure = ref('')
  watch(
    profile.values,
    values => {
      name.value = values.name
      slug.value = values.slug
      title.value = values.title
    },
    { immediate: true }
  )
  const slugHint = computed(() => (slug.value && profile.slugIssue(slug.value) ? 'Usa letras, números y guiones, sin espacios.' : null))

  async function submit() {
    failure.value = ''
    try {
      emit('done', await profile.confirm({ name: name.value, slug: slug.value, title: title.value }))
    } catch (error) {
      failure.value = failureOf(error, 'No se pudo guardar tu perfil. Vuelve a intentar.')
    }
  }
</script>

<template>
  <Stack gap="lg">
    <Stack gap="xs">
      <Heading :level="2" as="h1">Confirma tu perfil</Heading>
      <Text tone="muted">Así te ven los demás en el estudio.</Text>
    </Stack>
    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Tu nombre">
        <Input :id="id" v-model="name" autocomplete="name" required />
      </FormField>
      <FormField v-slot="{ id, describedBy }" label="Tu dirección" :error="slugHint">
        <Input :id="id" v-model="slug" :aria-describedby="describedBy" />
      </FormField>
      <FormField v-slot="{ id }" label="Una frase tuya">
        <Input :id="id" v-model="title" />
      </FormField>
      <Text v-if="failure || profile.error.value" size="sm" tone="destructive" role="alert">{{ failure || 'No pudimos ver tu perfil. Vuelve a intentar.' }}</Text>
      <Button type="submit" :disabled="profile.pending.value || profile.status.value === 'loading'">Continuar</Button>
    </form>
  </Stack>
</template>
