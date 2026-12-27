<script setup lang="ts">
  import { definePageMeta } from '#imports'

  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Recepcion from '@/features/cuenta/Recepcion.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { conCuentas, pagina } from '@/features/estudio/pagina'
  import Preguntas from '@/features/estudio/Preguntas.vue'
  import { DE_SOPORTE } from '@/features/estudio/textos'

  definePageMeta({ middleware: conCuentas('/contacto') })
  pagina({ titulo: 'Soporte | Unbroken Studio', descripcion: 'Ayuda con tu cuenta, tus clases y tu plan en la página y la app de Unbroken Studio.' })
</script>

<template>
  <Encabezado titulo="¿En qué te ayudamos?" />
  <Section space="lg">
    <Container width="sm">
      <Preguntas :preguntas="DE_SOPORTE" />
      <Heading :level="3" as="h2" class="mt-12">¿Es otra cosa?</Heading>
      <div class="mt-3"><Recepcion mensaje="Hola, necesito ayuda con mi cuenta de Unbroken Studio." /></div>
    </Container>
  </Section>
</template>
