<script setup lang="ts">
  import { APERTURA, BOTON, HAY_FECHA } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Section from '@/design-system/atoms/Section.vue'
  import Text from '@/design-system/atoms/Text.vue'
  import Corte from '@/design-system/organisms/Corte.vue'
  import { Button } from '@/design-system/primitives/button'
</script>

<template>
  <Section tone="band" class="pt-8 pb-14 sm:pt-14 sm:pb-20">
    <Container>
      <div class="@container">
        <Corte>
          <h1 class="font-heading py-[4cqw] text-center text-[10.3cqw] leading-[1.08] font-extrabold tracking-[-0.02em] text-balance sm:py-[2.4cqw] sm:text-[7cqw] lg:py-[1.7cqw] lg:text-[4.1cqw] lg:whitespace-nowrap">
            Ven y conoce el sistema inquebrantable.
          </h1>
        </Corte>
      </div>
      <div class="mt-10 flex flex-col items-center gap-6 text-center sm:mt-12">
        <Text size="xl" class="text-balance sm:text-2xl">60 minutos. Tú decides hasta dónde llegas.<template v-if="!HAY_FECHA"><br ><strong class="font-semibold">{{ APERTURA }}.</strong></template></Text>
        <Button variant="band" size="lg" class="w-full sm:w-auto" as-child><NuxtLink to="/clase-de-prueba">{{ BOTON.prueba }}</NuxtLink></Button>
      </div>
    </Container>
  </Section>
</template>
