<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import { FECHA_LEGAL, TERMINOS } from '@/assets/legal'
  import Documento from '@/features/estudio/Documento.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'

  definePageMeta({ middleware: conCuentas('/planes') })
  pagina({ titulo: 'Términos | Unbroken Studio', descripcion: 'Las reglas de Unbroken Studio: cuenta, clase de prueba, clases, planes, pausas y premios.' })
</script>

<template>
  <Encabezado titulo="Términos" />
  <Documento :secciones="TERMINOS" :nota="`Vigentes desde el ${FECHA_LEGAL}.`" />
</template>
