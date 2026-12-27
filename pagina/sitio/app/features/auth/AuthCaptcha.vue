<script setup lang="ts">
  import { CpCaptcha, type CaptchaStep } from '@ghl/clientportal-elements/clientportal'


  /** ClientPortal's captcha, while a sign-in step asks for one; once solved it goes with the next try. */
  defineProps<{ step: CaptchaStep }>()
</script>

<template>
  <component :is="CpCaptcha" v-if="step.captchaRequired.value" @verify="step.verifyCaptcha" @expired="step.resetCaptcha" @error="step.resetCaptcha" />
</template>
