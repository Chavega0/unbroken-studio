<script setup lang="ts">
  import { computed, ref } from 'vue'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { useSetPassword, type SignInOutcome } from '@ghl/clientportal-elements/clientportal'

  import AuthCaptcha from './AuthCaptcha.vue'
  import { failureOf } from './auth'


  /**
   * The password step a sign-in asked for: `setPassword` (an account with no password yet) or
   * `expiredPassword` (the portal's account migration). Emits the next outcome.
   */
  const props = defineProps<{ outcome: SignInOutcome }>()
  const emit = defineEmits<{ done: [outcome: SignInOutcome] }>()

  // The outcome as the sign-in returned it: useSetPassword reads what the platform attached to it.
  const step = useSetPassword(() => props.outcome)
  const password = ref('')
  const again = ref('')
  const failure = ref('')
  const expired = computed(() => props.outcome.status === 'expiredPassword')

  async function submit() {
    failure.value = ''
    try {
      const next = await step.setPassword(password.value, again.value)
      if (next.status !== 'captchaRequired') emit('done', next)
    } catch (error) {
      failure.value = failureOf(error, 'No se pudo guardar tu contraseña. Vuelve a intentar.')
    }
  }
</script>

<template>
  <Stack gap="lg">
    <Stack gap="xs">
      <Heading :level="2" as="h1">{{ expired ? 'Elige una contraseña nueva' : 'Elige tu contraseña' }}</Heading>
      <Text tone="muted">Para {{ step.email.value || 'tu cuenta' }}. Ocho caracteres o más.</Text>
    </Stack>
    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Contraseña">
        <Input :id="id" v-model="password" type="password" autocomplete="new-password" required />
      </FormField>
      <FormField v-slot="{ id }" label="Escríbela otra vez">
        <Input :id="id" v-model="again" type="password" autocomplete="new-password" required />
      </FormField>
      <Text v-if="failure" size="sm" tone="destructive" role="alert">{{ failure }}</Text>
      <AuthCaptcha :step="step" />
      <Button type="submit" :disabled="step.pending.value">Continuar</Button>
    </form>
  </Stack>
</template>
