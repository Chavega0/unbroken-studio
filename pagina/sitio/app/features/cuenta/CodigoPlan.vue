<script setup lang="ts">
  import { CpCaptcha } from '@ghl/clientportal-elements/clientportal'
  import { ref } from 'vue'

  import Text from '@/design-system/atoms/Text.vue'
  import FormField from '@/design-system/molecules/FormField.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Input } from '@/design-system/primitives/input'

  import type { usePlan } from './plan'

  /** El código al correo que Go High Level pide antes de enseñar un plan o un pago. */
  const props = defineProps<{ plan: ReturnType<typeof usePlan>; para: string }>()
  const { state, email, isSending, isVerifying, requestCode, verifyCode, captchaRequired, verifyCaptcha, resetCaptcha } = props.plan.acceso
  const codigo = ref('')
  const fallo = ref('')

  async function pide() {
    fallo.value = ''
    try {
      if ((await requestCode()) === 'captchaRequired') fallo.value = 'Confirma que eres una persona y vuelve a pedirlo.'
    } catch {
      fallo.value = 'No se pudo mandar el código. Vuelve a intentar en un momento.'
    }
  }
  async function revisa() {
    fallo.value = ''
    try {
      await verifyCode(String(codigo.value))
    } catch {
      fallo.value = 'Ese código no es. Revísalo o pide otro.'
      codigo.value = ''
    }
  }
</script>

<template>
  <div>
    <Text>{{ state === 'codeSent' ? `Escribe el código de seis números que mandamos a ${email}.` : `Te mandamos un código a ${email || 'tu correo'} ${para}.` }}</Text>
    <component :is="CpCaptcha" v-if="captchaRequired" class="mt-4" @verify="verifyCaptcha" @expired="resetCaptcha" @error="resetCaptcha" />
    <form v-if="state === 'codeSent'" class="mt-5 grid max-w-xs gap-4" @submit.prevent="revisa">
      <FormField v-slot="{ id, describedBy, invalid }" label="Código" :error="fallo">
        <Input :id="id" v-model="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" :aria-describedby="describedBy" :aria-invalid="invalid" class="text-xl tracking-[0.3em] tabular-nums" />
      </FormField>
      <Button type="submit" :disabled="String(codigo).trim().length !== 6 || isVerifying">Confirmar</Button>
      <Button type="button" variant="ghost" :disabled="isSending" @click="pide">Mandar otro código</Button>
    </form>
    <template v-else>
      <Text v-if="fallo" size="sm" tone="destructive" role="alert" class="mt-3">{{ fallo }}</Text>
      <Button class="mt-5" :disabled="isSending || state === 'loading'" @click="pide">Mandar código</Button>
    </template>
  </div>
</template>
