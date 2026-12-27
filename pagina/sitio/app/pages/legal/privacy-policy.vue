<script setup lang="ts">
  import { HAY_CUENTAS } from '@/assets/estudio'
  import { FECHA_LEGAL, PRIVACIDAD } from '@/assets/legal'
  import Documento from '@/features/estudio/Documento.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'

  pagina({ titulo: 'Aviso de privacidad | Unbroken Studio', descripcion: HAY_CUENTAS ? 'Qué datos guarda Unbroken Studio, para qué los usa y cómo puedes cambiarlos o borrarlos.' : 'La página de Unbroken Studio no te pide datos personales.' })
</script>

<template>
  <Encabezado titulo="Aviso de privacidad" />
  <Documento :secciones="PRIVACIDAD" :nota="HAY_CUENTAS ? `Vigente desde el ${FECHA_LEGAL}.` : undefined" />
</template>
