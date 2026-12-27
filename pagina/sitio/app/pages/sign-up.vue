<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import SignUpFlow from '@/features/auth/SignUpFlow.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'

  definePageMeta({ layout: 'auth', middleware: conCuentas() })
  pagina({ titulo: 'Crea tu cuenta | Unbroken Studio', descripcion: 'Crea tu cuenta para apartar tu primera clase en Unbroken Studio.', oculta: true })
</script>

<template>
  <SignUpFlow />
</template>
