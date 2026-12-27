<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { CORAZONES, HITS_POR_CLASE } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Corazones from '@/design-system/molecules/Corazones.vue'
  import Reloj from '@/design-system/molecules/Reloj.vue'

  import { usaAvance } from './avance'
  import { SISTEMA } from './textos'
  import Titulo from './Titulo.vue'

  /** Una clase: doce HITs que se van llenando mientras bajas. */
  const reloj = ref<HTMLElement>()
  const avance = usaAvance(reloj)
  const van = computed(() => Math.round(avance.value * HITS_POR_CLASE))
</script>

<template>
  <Section tone="band" class="border-band-foreground/15 border-t py-20 sm:py-32">
    <Container>
      <div class="grid items-center gap-x-20 gap-y-14 lg:grid-cols-2">
        <div>
          <Titulo titulo="Doce HITs en 60 minutos" />
          <Text size="lg" class="mt-6 max-w-[44ch] sm:text-xl">
            Box, muay thai, kickboxing y acondicionamiento en una hora, a tu nivel. Avalado por peleadores profesionales y con sparring opcional.
          </Text>
          <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Corazones :llenos="van === HITS_POR_CLASE ? 1 : 0" :total="CORAZONES.ubkn" sobre-negro />
            <Text size="lg" class="max-w-[24ch]">Cada clase llena un corazón. Son cinco por semana.</Text>
          </div>
        </div>
        <div ref="reloj" class="@container mx-auto w-full max-w-[21rem] sm:max-w-[30rem]"><Reloj :van="van" /></div>
      </div>

      <dl class="border-band-foreground/20 mt-20 grid border-t sm:mt-28 lg:grid-cols-3">
        <div v-for="(s, i) in SISTEMA" :key="s.titulo" class="border-band-foreground/20 border-b py-8 lg:border-b-0 lg:py-10" :class="['lg:pr-10', 'lg:border-l lg:px-10', 'lg:border-l lg:pl-10'][i]">
          <dt class="font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">{{ s.titulo }}</dt>
          <dd class="text-band-foreground/75 mt-3 max-w-[40ch] text-lg leading-relaxed">{{ s.texto }}</dd>
        </div>
      </dl>
    </Container>
  </Section>
</template>
