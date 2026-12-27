<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import Cuenta from '@/features/cuenta/Cuenta.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'

  definePageMeta({ middleware: conCuentas() })
  pagina({ titulo: 'Mi cuenta | Unbroken Studio', descripcion: 'Tus clases, tus HITs, tus corazones y tu plan.', oculta: true })
</script>

<template>
  <Cuenta />
</template>
