<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import SignInFlow from '@/features/auth/SignInFlow.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'

  definePageMeta({ layout: 'auth', middleware: conCuentas() })
  pagina({ titulo: 'Entrar | Unbroken Studio', descripcion: 'Entra a tu cuenta de Unbroken Studio.', oculta: true })
</script>

<template>
  <SignInFlow />
</template>
