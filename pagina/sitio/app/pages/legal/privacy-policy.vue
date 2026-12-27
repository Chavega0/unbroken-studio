<script setup lang="ts">
  import { FECHA_LEGAL, PRIVACIDAD } from '@/assets/legal'
  import Documento from '@/features/estudio/Documento.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'

  pagina({ titulo: 'Aviso de privacidad | Unbroken Studio', descripcion: 'Qué datos guarda Unbroken Studio, para qué los usa y cómo puedes cambiarlos o borrarlos.' })
</script>

<template>
  <Encabezado titulo="Aviso de privacidad" />
  <Documento :secciones="PRIVACIDAD" :nota="`Vigente desde el ${FECHA_LEGAL}.`" />
</template>
