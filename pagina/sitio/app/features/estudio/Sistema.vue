<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import { TITULAR } from '@/design-system/atoms/scale'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Corazones from '@/design-system/molecules/Corazones.vue'
  import Foto from '@/design-system/molecules/Foto.vue'

  import Carta from './Carta.vue'
  import SeGana from './SeGana.vue'
  import Titulo from './Titulo.vue'

  /** El sistema completo: cómo se entrena, quién te acompaña y qué se gana. */
  const PARTES = [
    { titulo: 'Entrenas', texto: 'Doce HITs en 60 minutos: puños, patadas, rodillazos y acondicionamiento. Llegas a tu nivel y subes desde ahí.' },
    { titulo: 'Te acompañan', texto: 'Antes de tu primera clase platicamos tu meta. Tu coach te escribe cada dos semanas y nota cada avance.' },
    { titulo: 'Perteneces', texto: 'Running club los sábados a las 8:00 am, un evento cada trimestre y un grupo que te espera.' },
  ] as const
</script>

<template>
  <Section class="py-20 sm:py-32">
    <Container>
      <Titulo titulo="El sistema inquebrantable" />
      <dl class="border-foreground mt-12 border-t-2 sm:mt-16">
        <div v-for="p in PARTES" :key="p.titulo" class="border-border grid gap-x-12 gap-y-3 border-b py-9 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-12">
          <dt class="font-heading text-[clamp(2.25rem,10vw,3.25rem)] leading-none font-extrabold tracking-[-0.035em] lg:text-7xl">{{ p.titulo }}</dt>
          <dd class="max-w-[46ch] text-lg leading-relaxed sm:text-xl sm:leading-relaxed">{{ p.texto }}</dd>
        </div>
      </dl>
    </Container>
  </Section>

  <Section tone="muted" class="overflow-hidden py-20 sm:py-32">
    <Container class="grid items-center gap-x-24 gap-y-14 lg:grid-cols-[1.15fr_1fr]">
      <div>
        <Titulo titulo="Una carta a quien vas a ser en un año" />
        <Text size="lg" class="mt-7 max-w-[44ch] sm:text-xl">Al inscribirte le escribes a la persona que vas a ser dentro de doce meses. Puedes escribirla, grabarla o subirla ya hecha.</Text>
        <Text size="lg" class="mt-4 max-w-[44ch] font-semibold sm:text-xl">La lee tu coach. Así sabe por qué entrenas y te acompaña hasta que llegues.</Text>
      </div>
      <Carta class="mx-auto w-full max-w-[28rem]" />
    </Container>
  </Section>

  <Section class="pt-20 pb-0 sm:pt-32 sm:pb-0">
    <Container>
      <div class="grid items-end gap-x-20 gap-y-7 lg:grid-cols-2">
        <Titulo titulo="HITs y corazones" />
        <Text size="lg" class="max-w-[46ch] sm:text-xl">Cada clase suma 12 HITs y llena un corazón. Son cinco por semana y cada lunes empiezan de cero. Los HITs se acumulan siempre.</Text>
      </div>
      <Corazones :llenos="3" :total="5" grandes class="mt-12 sm:mt-16" />
    </Container>
  </Section>
  <SeGana />

  <Section tone="band" class="relative isolate overflow-hidden py-24 sm:py-36">
    <div class="muro-lado sistema-muro -z-20" aria-hidden="true" />
    <div class="sistema-costal absolute -z-10" aria-hidden="true"><Foto nombre="costal" :ancho="668" :alto="3193" /></div>
    <Container>
      <p class="font-heading max-w-[10ch] font-extrabold" :class="TITULAR.frase">El sparring es opcional. Las ganas, no.</p>
      <dl class="border-band-foreground/30 mt-12 grid max-w-3xl gap-x-14 gap-y-8 border-t pt-8 sm:grid-cols-2">
        <div>
          <dt class="font-heading text-2xl font-extrabold tracking-tight">Running club</dt>
          <dd class="mt-2 text-lg leading-relaxed">Sábados, 8:00 am. Salimos del estudio y corremos juntos.</dd>
        </div>
        <div>
          <dt class="font-heading text-2xl font-extrabold tracking-tight">Equipo de pelea</dt>
          <dd class="mt-2 text-lg leading-relaxed">Va aparte y por invitación. Se reconoce por los shorts negros.</dd>
        </div>
      </dl>
    </Container>
  </Section>
</template>

<style scoped>
  .sistema-muro {
    left: 85%;
    height: 100%;
  }
  .sistema-costal {
    top: -10.5rem;
    right: 0.5rem;
    width: 9rem;
  }
  @media (min-width: 64rem) {
    .sistema-muro {
      left: 76%;
    }
    .sistema-costal {
      top: -23rem;
      right: max(5rem, calc(50vw - 33rem));
      width: 18.5rem;
    }
  }
</style>
