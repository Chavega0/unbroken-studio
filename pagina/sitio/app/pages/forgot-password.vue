<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import ForgotPasswordForm from '@/features/auth/ForgotPasswordForm.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'

  definePageMeta({ layout: 'auth', middleware: conCuentas() })
  pagina({ titulo: 'Olvidé mi contraseña | Unbroken Studio', descripcion: 'Pide una liga para elegir otra contraseña.', oculta: true })
</script>

<template>
  <ForgotPasswordForm />
</template>
