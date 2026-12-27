<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { navigateTo, useRoute } from '#imports'

  import Heading from '@/design-system/atoms/Heading.vue'
  import Stack from '@/design-system/atoms/Stack.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'
  import { signInPath } from '@/lib/clientportal'
  import { CpGoogleSignIn, useSignUp } from '@ghl/clientportal-elements/clientportal'

  import AuthCaptcha from './AuthCaptcha.vue'
  import { afterSignIn, failureOf, motivoDe, PASSWORD_HINT } from './auth'

  /**
   * ClientPortal's sign-up: name, email and password, then the 6-digit code it emails, which
   * creates the account and signs the member in. Google signs up too.
   */
  const signUp = useSignUp()
  const route = useRoute()
  // Signing in instead keeps the page the visitor came from.
  const signInHref = computed(() => signInPath(afterSignIn(route.query.redirect)))
  const name = ref('')
  const email = ref('')
  const password = ref('')
  const code = ref('')
  const failure = ref('')
  const passwordHint = computed(() => {
    const issue = password.value ? signUp.passwordIssue(password.value) : null
    return issue === null ? null : PASSWORD_HINT[issue]
  })

  async function attempt(run: () => Promise<unknown>, fallback: string) {
    failure.value = ''
    try {
      await run()
    } catch (error) {
      failure.value = failureOf(error, fallback)
    }
  }
  const requestCode = () =>
    attempt(() => signUp.requestCode({ name: name.value, email: email.value, password: password.value }), 'No se pudo crear tu cuenta. Revisa tus datos y vuelve a intentar.')
  const verifyCode = () =>
    attempt(async () => {
      const outcome = await signUp.verifyCode(code.value)
      await navigateTo(outcome.status === 'signedIn' ? afterSignIn(route.query.redirect) : signInHref.value)
    }, 'Ese código no es. Revísalo o pide otro.')
  const onGoogle = async () => navigateTo(afterSignIn(route.query.redirect))
</script>

<template>
  <Stack gap="lg">
    <Stack gap="xs">
      <Heading :level="2" as="h1">{{ signUp.codeSent.value ? 'Revisa tu correo' : 'Crea tu cuenta' }}</Heading>
      <Text tone="muted">{{ signUp.codeSent.value ? `Mandamos un código de seis números a ${signUp.email.value}.` : motivoDe(route.query.redirect) || 'Una cuenta por persona. Tarda un minuto.' }}</Text>
    </Stack>
    <form v-if="signUp.codeSent.value" class="flex flex-col gap-4" @submit.prevent="verifyCode">
      <FormField v-slot="{ id }" label="Código">
        <Input :id="id" v-model="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required />
      </FormField>
      <Text v-if="failure" size="sm" tone="destructive" role="alert">{{ failure }}</Text>
      <Button type="submit" :disabled="signUp.pending.value">Crear mi cuenta</Button>
      <Button type="button" variant="ghost" :disabled="!signUp.canResend.value" @click="attempt(signUp.resendCode, 'No se pudo mandar otro código. Espera un momento.')">
        Mandar otro código
      </Button>
    </form>
    <template v-else>
      <component :is="CpGoogleSignIn" @outcome="onGoogle" @error="(message: string) => (failure = failureOf(message, 'No se pudo con Google. Usa tu correo.'))" />
      <form class="flex flex-col gap-4" @submit.prevent="requestCode">
        <FormField v-slot="{ id }" label="Tu nombre">
          <Input :id="id" v-model="name" autocomplete="name" required />
        </FormField>
        <FormField v-slot="{ id }" label="Correo">
          <Input :id="id" v-model="email" type="email" autocomplete="email" required />
        </FormField>
        <FormField v-slot="{ id, describedBy }" label="Contraseña" description="Ocho caracteres o más, con mayúscula, minúscula, número y símbolo." :error="passwordHint">
          <Input :id="id" v-model="password" type="password" autocomplete="new-password" :aria-describedby="describedBy" required />
        </FormField>
        <Text v-if="failure" size="sm" tone="destructive" role="alert">{{ failure }}</Text>
        <AuthCaptcha :step="signUp" />
        <Button type="submit" :disabled="signUp.pending.value">Continuar</Button>
      </form>
      <Text size="sm" tone="muted">
        Al continuar aceptas los <NuxtLink to="/legal/terms-of-service" class="underline underline-offset-4">términos</NuxtLink> y el <NuxtLink to="/legal/privacy-policy" class="underline underline-offset-4">aviso de privacidad</NuxtLink>.
      </Text>
      <Text>¿Ya tienes cuenta? <NuxtLink :to="signInHref" class="inline-block py-2 font-semibold underline underline-offset-4">Entrar</NuxtLink></Text>
    </template>
  </Stack>
</template>
