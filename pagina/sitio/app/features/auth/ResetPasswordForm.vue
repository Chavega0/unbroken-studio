<script setup lang="ts">
  import { computed, ref } from 'vue'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Checkbox } from '@/design-system/primitives/checkbox'
  import { Input } from '@/design-system/primitives/input'
  import { Skeleton } from '@/design-system/primitives/skeleton'
  import { signInPath } from '@/lib/clientportal'
  import { useResetPassword } from '@ghl/clientportal-elements/clientportal'

  import { failureOf, PASSWORD_HINT } from './auth'

  /**
   * The page ClientPortal's reset email links to (`/reset-password?userId=…&token=…`): checks the
   * link, then sets the new password. An expired or used link offers a new one.
   */
  const reset = useResetPassword(() => window.location.href)
  const password = ref('')
  const signOutEverywhere = ref(false)
  const done = ref(false)
  const expired = ref(false)
  const failure = ref('')
  const passwordHint = computed(() => {
    const issue = password.value ? reset.passwordIssue(password.value) : null
    return issue === null ? null : PASSWORD_HINT[issue]
  })

  async function submit() {
    failure.value = ''
    try {
      const result = await reset.reset(password.value, { signOutEverywhere: signOutEverywhere.value })
      done.value = result === 'reset'
      expired.value = result === 'expired'
    } catch (error) {
      failure.value = failureOf(error, 'No se pudo cambiar tu contraseña. Vuelve a intentar.')
    }
  }
</script>

<template>
  <Stack gap="lg">
    <Stack v-if="reset.status.value === 'loading'" gap="sm" role="status">
      <Skeleton class="h-8 w-2/3" />
      <Skeleton class="h-10 w-full" />
    </Stack>
    <template v-else-if="done">
      <Heading :level="2" as="h1">Cambiamos tu contraseña</Heading>
      <Button as-child><NuxtLink :to="signInPath('/cuenta')">Entrar</NuxtLink></Button>
    </template>
    <template v-else-if="expired || reset.status.value !== 'ready'">
      <Heading :level="2" as="h1">Esta liga ya venció</Heading>
      <Text tone="muted">Cada liga sirve una vez y por poco tiempo. Pide otra.</Text>
      <Button as-child><NuxtLink to="/forgot-password">Mandar otra liga</NuxtLink></Button>
    </template>
    <template v-else>
      <Heading :level="2" as="h1">Elige una contraseña nueva</Heading>
      <form class="flex flex-col gap-4" @submit.prevent="submit">
        <FormField v-slot="{ id, describedBy }" label="Contraseña nueva" description="Ocho caracteres o más, con mayúscula, minúscula, número y símbolo." :error="passwordHint">
          <Input :id="id" v-model="password" type="password" autocomplete="new-password" :aria-describedby="describedBy" required />
        </FormField>
        <label class="flex min-h-11 items-center gap-3"><Checkbox v-model="signOutEverywhere" class="size-5" /> Cerrar mi sesión en otros aparatos</label>
        <Text v-if="failure" size="sm" tone="destructive" role="alert">{{ failure }}</Text>
        <Button type="submit" :disabled="reset.pending.value">Cambiar contraseña</Button>
      </form>
    </template>
  </Stack>
</template>
