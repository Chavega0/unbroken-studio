<script setup lang="ts">
  import { FUNDADOR, GARANTIA, HAY_CUENTAS, PLANES } from '@/assets/estudio'
  import { hayFundador, textoFecha } from '@/assets/fechas'
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import { Button } from '@/design-system/primitives/button'

  const LISTA = [
    ...(hayFundador()
      ? [{ plan: PLANES.fundador, titulo: 'Socio fundador', texto: `Sin inscripción, el mismo precio por doce meses${GARANTIA ? ', guantes incluidos y garantía' : ' y guantes incluidos'}. ${FUNDADOR.lugares} lugares, hasta el ${textoFecha(FUNDADOR.hasta)}.`, boton: HAY_CUENTAS ? 'Ser socio fundador' : 'Ver socio fundador', ruta: '/socio-fundador' }]
      : []),
    { plan: PLANES['2x1'], titulo: '2x1', texto: 'Dos personas que se inscriben juntas. Cada quien con su cuenta y clases ilimitadas.', boton: HAY_CUENTAS ? 'Inscríbanse juntos' : 'Ver 2x1', ruta: '/2x1' },
    { plan: PLANES.elite, titulo: 'Élite', texto: 'Pagas diez meses y entrenas doce. Inscripción, guantes y playera incluidos.', boton: 'Ver Élite', ruta: '/planes#elite' },
  ]
</script>

<template>
  <Section class="pt-8 pb-20 sm:pt-12 sm:pb-28">
    <Container>
      <article v-for="x in LISTA" :key="x.ruta" class="border-border grid gap-x-12 gap-y-5 border-b py-10 sm:grid-cols-[1.4fr_1fr] sm:py-14 lg:grid-cols-[1.4fr_1fr_auto] lg:items-end">
        <div>
          <Heading :level="2" class="sm:text-5xl">{{ x.titulo }}</Heading>
          <p class="mt-3 max-w-[46ch] text-lg leading-relaxed">{{ x.texto }}</p>
        </div>
        <p><span class="font-heading block text-4xl leading-none font-extrabold tracking-tight tabular-nums">{{ x.plan.precio }}</span><span class="text-muted-foreground mt-2 block">{{ x.plan.cada }}</span></p>
        <Button as-child class="w-full sm:w-auto sm:justify-self-start"><NuxtLink :to="x.ruta">{{ x.boton }}</NuxtLink></Button>
      </article>
    </Container>
  </Section>
</template>
