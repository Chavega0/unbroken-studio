<script setup lang="ts">
  import Cuenta from '@/features/cuenta/Cuenta.vue'
  import { pagina } from '@/features/estudio/pagina'

  pagina({ titulo: 'Mi cuenta | Unbroken Studio', descripcion: 'Tus clases, tus HITs, tus corazones y tu plan.', oculta: true })
</script>

<template>
  <Cuenta />
</template>
