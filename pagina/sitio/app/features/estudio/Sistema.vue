<script setup lang="ts">
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Corazones from '@/design-system/molecules/Corazones.vue'

  import Premios from './Premios.vue'

  /** El sistema completo: cómo se entrena, quién te acompaña y qué se gana. */
  const PARTES = [
    { titulo: 'Entrenas', texto: 'Doce HITs en 60 minutos: puños, patadas, rodillazos y acondicionamiento. Llegas a tu nivel y subes desde ahí.' },
    { titulo: 'Te acompañan', texto: 'Antes de tu primera clase platicamos tu meta. Tu coach te escribe cada dos semanas y nota cada avance.' },
    { titulo: 'Perteneces', texto: 'Running club los sábados a las 8:00 am, un evento cada trimestre y un grupo que te espera.' },
  ] as const
</script>

<template>
  <Section space="lg">
    <Container>
      <Heading :level="2">El sistema inquebrantable</Heading>
      <dl class="border-foreground mt-8 border-t-2 sm:mt-10">
        <div v-for="p in PARTES" :key="p.titulo" class="border-border grid gap-x-12 gap-y-2 border-b py-7 sm:grid-cols-[1fr_1.6fr] sm:py-9">
          <dt class="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">{{ p.titulo }}</dt>
          <dd class="max-w-[56ch] text-lg leading-relaxed">{{ p.texto }}</dd>
        </div>
      </dl>
    </Container>
  </Section>

  <Section tone="muted" space="lg">
    <Container class="grid gap-10 lg:grid-cols-2 lg:gap-20">
      <Heading :level="2" class="lg:text-5xl">Una carta a la persona que vas a ser en un año</Heading>
      <div>
        <Text size="lg">Al inscribirte le escribes a quien vas a ser dentro de doce meses. Puedes escribirla, grabarla o subirla ya hecha.</Text>
        <Text size="lg" class="mt-4">La lee tu coach. Así sabe por qué entrenas y te acompaña hasta que llegues.</Text>
      </div>
    </Container>
  </Section>

  <Section space="lg">
    <Container>
      <div class="grid gap-8 lg:grid-cols-2 lg:gap-20">
        <Heading :level="2">HITs y corazones</Heading>
        <div>
          <Corazones :llenos="3" :total="5" />
          <Text size="lg" class="mt-5">Cada clase suma 12 HITs y llena un corazón. Son cinco por semana y cada lunes empiezan de cero. Los HITs se acumulan siempre.</Text>
        </div>
      </div>
      <div class="mt-14 sm:mt-20"><Premios /></div>
    </Container>
  </Section>

  <Section tone="band" space="lg">
    <Container>
      <p class="font-heading text-[2rem] leading-[1.08] font-extrabold tracking-[-0.02em] sm:text-6xl">El sparring es opcional. <span class="block">Las ganas, no.</span></p>
      <dl class="border-band-foreground/25 mt-12 grid gap-10 border-t pt-10 sm:grid-cols-2 lg:gap-20">
        <div>
          <dt class="font-heading text-xl font-extrabold tracking-tight">Running club</dt>
          <dd class="text-band-foreground/75 mt-2 leading-relaxed">Sábados, 8:00 am. Salimos del estudio y corremos juntos.</dd>
        </div>
        <div>
          <dt class="font-heading text-xl font-extrabold tracking-tight">Equipo de pelea</dt>
          <dd class="text-band-foreground/75 mt-2 leading-relaxed">Va aparte y por invitación. Se reconoce por los shorts negros.</dd>
        </div>
      </dl>
    </Container>
  </Section>
</template>
