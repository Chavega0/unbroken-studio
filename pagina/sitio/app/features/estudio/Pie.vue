<script setup lang="ts">
  import { useMember } from '@ghl/clientportal-elements/clientportal'
  import { computed } from 'vue'

  import { useRoute } from '#imports'

  import { APERTURA, BOTON, ESTUDIO, HAY_CUENTAS, HAY_FECHA, whatsapp } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Heading from '@/design-system/atoms/Heading.vue'
  import { TITULAR } from '@/design-system/atoms/scale'
  import Foto from '@/design-system/molecules/Foto.vue'
  import Marca from '@/design-system/molecules/Marca.vue'
  import { Button } from '@/design-system/primitives/button'

  const COLUMNAS = HAY_CUENTAS
    ? [
        { titulo: 'El estudio', ligas: [['Quiénes somos', '/quienes-somos'], ['Agenda', '/agenda'], ['Kids', '/kids'], ['Contacto', '/contacto']] },
        { titulo: 'Inscríbete', ligas: [['Planes', '/planes'], ['Promociones', '/promociones'], ['Tienda', '/tienda'], ['Mi cuenta', '/cuenta']] },
        { titulo: 'Ayuda', ligas: [['Soporte', '/soporte'], ['Aviso de privacidad', '/legal/privacy-policy'], ['Términos', '/legal/terms-of-service'], ['Borrar mi cuenta', '/borrar-cuenta']] },
      ]
    : [
        { titulo: 'El estudio', ligas: [['Quiénes somos', '/quienes-somos'], ['Kids', '/kids'], ['Contacto', '/contacto'], ['Aviso de privacidad', '/legal/privacy-policy']] },
        { titulo: 'Entrena', ligas: [['Agenda', '/agenda'], ['Planes', '/planes'], ['Promociones', '/promociones'], ['Tienda', '/tienda']] },
      ]
  const route = useRoute()
  /** La portada ya dice el eslogan: ahí se cierra con la otra frase. */
  const frase = computed(() => (route.path === '/' ? 'Nadie se hace inquebrantable solo.' : ESTUDIO.eslogan))
  const { signedIn } = useMember()
  const adentro = computed(() => HAY_CUENTAS && signedIn.value)
  const platica = whatsapp('Hola, llegué por la página de Unbroken Studio.')
</script>

<template>
  <footer class="bg-band text-band-foreground relative isolate overflow-hidden">
    <div v-if="route.path === '/'" class="pie-cadena absolute top-0 right-0 -z-10" aria-hidden="true"><Foto nombre="cadena" :ancho="1000" :alto="620" /></div>
    <Container class="pt-20 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:pt-32">
      <div class="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <Heading :level="2" as="p" :class="route.path === '/' ? `max-w-[13ch] ${TITULAR.palabra}` : `max-w-[9ch] ${TITULAR.frase}`">{{ frase }}</Heading>
        <div class="flex flex-wrap gap-3">
          <Button variant="band" size="lg" class="w-full sm:w-auto" as-child><NuxtLink :to="adentro ? '/agenda' : '/clase-de-prueba'">{{ adentro ? BOTON.agenda : BOTON.prueba }}</NuxtLink></Button>
          <Button v-if="platica" variant="band-outline" size="lg" as-child><a :href="platica" target="_blank" rel="noopener">WhatsApp</a></Button>
        </div>
      </div>

      <div class="border-band-foreground/25 mt-14 grid gap-10 border-t pt-10 sm:mt-20 lg:grid-cols-[1.4fr_2fr] lg:gap-16">
        <address class="leading-relaxed not-italic">
          <span class="font-semibold">{{ ESTUDIO.calle }}</span><br >
          {{ ESTUDIO.colonia }}, {{ ESTUDIO.ciudad }}<br >
          <template v-if="!HAY_FECHA"><span class="font-semibold">{{ APERTURA }}.</span><br ></template>
          <span class="text-band-foreground/70">Lunes a viernes, 7:00&nbsp;am a 9:00&nbsp;pm.<br class="hidden sm:inline" > Sábado, desde las 8:00&nbsp;am.</span><br >
          <a :href="ESTUDIO.mapa" target="_blank" rel="noopener" class="focus-visible:outline-band-foreground mt-2 inline-block py-2 font-semibold underline underline-offset-4">Cómo llegar</a>
        </address>
        <div class="grid grid-cols-2 gap-x-6 gap-y-10" :class="COLUMNAS.length > 2 ? 'sm:grid-cols-3' : ''">
          <nav v-for="c in COLUMNAS" :key="c.titulo" :aria-label="c.titulo">
            <p class="font-semibold">{{ c.titulo }}</p>
            <ul class="mt-2">
              <li v-for="[texto, ruta] in c.ligas" :key="ruta">
                <NuxtLink :to="ruta" class="text-band-foreground/70 hover:text-band-foreground focus-visible:outline-band-foreground inline-block py-1.5">{{ texto }}</NuxtLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div class="mt-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <Marca forma="completa" class="w-52" />
        <p class="text-band-foreground/70 text-[0.9375rem]">Avalado por peleadores profesionales.</p>
      </div>
    </Container>
  </footer>
</template>

<style scoped>
  .pie-cadena {
    width: 150%;
    opacity: 0.3;
    mask-image: linear-gradient(to bottom, var(--band) 30%, transparent 92%);
  }
  @media (min-width: 64rem) {
    .pie-cadena {
      right: -13rem;
      width: min(58vw, 62rem);
      opacity: 1;
      mask-image: linear-gradient(to bottom, var(--band) 45%, transparent 96%);
    }
  }
</style>
