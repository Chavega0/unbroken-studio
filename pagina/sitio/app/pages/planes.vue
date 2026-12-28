<script setup lang="ts">
  import { APERTURA, BOTON, HAY_FECHA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import ListaPlanes from '@/features/estudio/ListaPlanes.vue'
  import Preguntas from '@/features/estudio/Preguntas.vue'
  import { DE_PLANES } from '@/features/estudio/textos'
  import Titulo from '@/features/estudio/Titulo.vue'

  pagina({
    titulo: 'Planes y precios | Unbroken Studio',
    descripcion: 'Clases ilimitadas de box, muay thai y kickboxing en Coyoacán desde $1,299 al mes. Comercial, 2x1, Kids y Élite.',
  })
</script>

<template>
  <Encabezado titulo="Planes" imagen="guantes-par" :texto="`${HAY_FECHA ? '' : `${APERTURA}. `}Tu primera clase es gratis. Ahí platicas tu meta y te inscribes. Precios en pesos mexicanos.`">
    <Button variant="band" size="lg" as-child><NuxtLink to="/clase-de-prueba">{{ BOTON.prueba }}</NuxtLink></Button>
  </Encabezado>
  <Section class="pt-8 sm:pt-12"><Container><ListaPlanes /></Container></Section>
  <Section class="pt-4 pb-20 sm:pb-28">
    <Container class="grid gap-x-20 gap-y-8 lg:grid-cols-[1fr_1.6fr]">
      <Titulo titulo="Antes de inscribirte" class="content-start self-start" />
      <Preguntas :preguntas="DE_PLANES" />
    </Container>
  </Section>
</template>
