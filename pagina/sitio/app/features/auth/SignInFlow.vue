<script setup lang="ts">
  import { computed, ref, shallowRef } from 'vue'

  import { navigateTo, useRoute } from '#imports'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Inline from '@/design-system/atoms/Inline.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { signUpPath } from '@/lib/clientportal'
  import { CpGoogleSignIn, useSignIn, type SignInOutcome } from '@ghl/clientportal-elements/clientportal'

  import AuthCaptcha from './AuthCaptcha.vue'
  import ProfileForm from './ProfileForm.vue'
  import SetPasswordForm from './SetPasswordForm.vue'
  import { afterSignIn, failureOf, motivoDe } from './auth'


  /**
   * ClientPortal's sign-in: email and password or Google, then any step the portal asks for first
   * (a password to set, a profile to confirm). Every outcome is routed here, in one place
   * (`.ai-builder/elements/skills/clientportal.md`); a signed-in member goes to `?redirect=` or home.
   */
  const signIn = useSignIn()
  const route = useRoute()
  // Quien crea su cuenta desde aquí también regresa a donde iba.
  const crear = computed(() => signUpPath(afterSignIn(route.query.redirect)))
  const email = ref('')
  const password = ref('')
  const failure = ref('')
  const step = ref<'signIn' | 'password' | 'profile'>('signIn')
  // Kept as returned (a ref() would proxy it): the password step reads what the platform attached.
  const asked = shallowRef<SignInOutcome | null>(null)

  async function onOutcome(outcome: SignInOutcome) {
    failure.value = ''
    if (outcome.status === 'signedIn') await navigateTo(afterSignIn(route.query.redirect))
    else if (outcome.status === 'setPassword' || outcome.status === 'expiredPassword') {
      asked.value = outcome
      step.value = 'password'
    } else if (outcome.status === 'confirmProfile') step.value = 'profile'
    else if (outcome.status === 'noAccount') await navigateTo(crear.value)
    else if (outcome.status === 'banned') failure.value = 'Esta cuenta no puede entrar. Pasa a recepción y lo vemos contigo.'
    // captchaRequired: the captcha shows below the form; the member submits again.
  }

  async function submit() {
    failure.value = ''
    try {
      await onOutcome(await signIn.signIn(email.value, password.value))
    } catch (error) {
      failure.value = failureOf(error, 'No se pudo entrar. Revisa tus datos y vuelve a intentar.')
    }
  }
</script>

<template>
  <SetPasswordForm v-if="step === 'password' && asked" :outcome="asked" @done="onOutcome" />
  <ProfileForm v-else-if="step === 'profile'" @done="onOutcome" />
  <Stack v-else gap="lg">
    <Stack gap="xs">
      <Heading :level="2" as="h1">Entrar</Heading>
      <Text tone="muted">{{ motivoDe(route.query.redirect) || 'Tus clases, tus HITs y tu plan.' }}</Text>
    </Stack>
    <component :is="CpGoogleSignIn" @outcome="onOutcome" @error="(message: string) => (failure = failureOf(message, 'No se pudo entrar con Google. Usa tu correo.'))" />
    <form class="flex flex-col gap-4" @submit.prevent="submit">
      <FormField v-slot="{ id }" label="Correo">
        <Input :id="id" v-model="email" type="email" autocomplete="email" required />
      </FormField>
      <FormField v-slot="{ id }" label="Contraseña">
        <Input :id="id" v-model="password" type="password" autocomplete="current-password" required />
      </FormField>
      <Text v-if="failure" size="sm" tone="destructive" role="alert">{{ failure }}</Text>
      <AuthCaptcha :step="signIn" />
      <Button type="submit" :disabled="signIn.pending.value">Entrar</Button>
    </form>
    <Inline justify="between" class="gap-x-6">
      <NuxtLink :to="crear" class="inline-block py-2 font-semibold underline underline-offset-4">Crear mi cuenta</NuxtLink>
      <NuxtLink to="/forgot-password" class="inline-block py-2 underline underline-offset-4">Olvidé mi contraseña</NuxtLink>
    </Inline>
  </Stack>
</template>
