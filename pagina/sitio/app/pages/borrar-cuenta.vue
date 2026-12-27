<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import Documento from '@/features/estudio/Documento.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'
  import Recepcion from '@/features/cuenta/Recepcion.vue'

  definePageMeta({ middleware: conCuentas() })
  pagina({ titulo: 'Borrar mi cuenta | Unbroken Studio', descripcion: 'Cómo pedir que se borre tu cuenta de Unbroken Studio y qué pasa con tus datos.' })
  const PASOS = [
    { titulo: 'Desde la app', parrafos: ['Entra a tu cuenta y elige «Eliminar mi cuenta».'] },
    { titulo: 'Con nosotros', parrafos: ['Pídelo con el correo de tu cuenta, para confirmar que eres tú. Si tienes un plan, primero cancelamos tu cobro.'] },
    { titulo: 'Qué se borra', parrafos: ['Tus datos, tus clases, tus HITs y tu carta, en máximo treinta días. Conservamos solo los comprobantes de pago que pide la ley.'] },
  ] as const
</script>

<template>
  <Encabezado titulo="Borrar mi cuenta" />
  <Documento :secciones="PASOS"><Recepcion mensaje="Hola, quiero borrar mi cuenta de Unbroken Studio." /></Documento>
</template>
