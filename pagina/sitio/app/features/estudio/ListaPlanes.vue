<script setup lang="ts">
  import { computed } from 'vue'

  import { PLANES } from '@/assets/estudio'
  import { hayFundador } from '@/assets/fechas'

  import PlanDetalle from './PlanDetalle.vue'

  /** Élite va primero y en negro. El de socio fundador aparece mientras hay lugares. */
  const lista = computed(() => [PLANES.elite, ...(hayFundador() ? [PLANES.fundador] : []), PLANES.comercial, PLANES['2x1'], PLANES.kids])
</script>

<template>
  <div><PlanDetalle v-for="p in lista" :key="p.clave" :plan="p" :negro="p.clave === 'elite'" /></div>
</template>
