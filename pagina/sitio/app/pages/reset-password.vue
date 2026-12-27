<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import ResetPasswordForm from '@/features/auth/ResetPasswordForm.vue'
  import { pagina } from '@/features/estudio/pagina'

  definePageMeta({ layout: 'auth' })
  pagina({ titulo: 'Elige una contraseña nueva | Unbroken Studio', descripcion: 'Elige una contraseña nueva para tu cuenta.', oculta: true })
</script>

<template>
  <ResetPasswordForm />
</template>
