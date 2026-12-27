<script setup lang="ts">
  import { ref } from 'vue'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { signInPath } from '@/lib/clientportal'
  import { useForgotPassword } from '@ghl/clientportal-elements/clientportal'

  import AuthCaptcha from './AuthCaptcha.vue'
  import { failureOf } from './auth'

  /** "Forgot password": ClientPortal emails a link to /reset-password. */
  const forgot = useForgotPassword()
  const email = ref('')
  const sent = ref(false)
  const failure = ref('')

  async function submit() {
    failure.value = ''
    try {
      sent.value = (await forgot.requestReset(email.value)) === 'emailSent'
    } catch (error) {
      failure.value = failureOf(error, 'No se pudo mandar el correo. Vuelve a intentar.')
    }
  }
</script>

<template>
  <Stack gap="lg">
    <Stack gap="xs">
      <Heading :level="2" as="h1">{{ sent ? 'Revisa tu correo' : 'Olvidé mi contraseña' }}</Heading>
      <Text tone="muted">{{ sent ? `Si ${email} tiene cuenta, ahí va una liga para elegir otra contraseña.` : 'Te mandamos una liga para elegir otra.' }}</Text>
    </Stack>
    <form v-if="!sent" class="flex flex-col gap-4" @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Correo">
        <Input :id="id" v-model="email" type="email" autocomplete="email" required />
      </FormField>
      <Text v-if="failure" size="sm" tone="destructive" role="alert">{{ failure }}</Text>
      <AuthCaptcha :step="forgot" />
      <Button type="submit" :disabled="forgot.pending.value">Mandar la liga</Button>
    </form>
    <NuxtLink :to="signInPath()" class="inline-block py-2 font-semibold underline underline-offset-4 w-fit">Regresar</NuxtLink>
  </Stack>
</template>
