<script setup lang="ts">
  import { useMember } from '@ghl/clientportal-elements/clientportal'
  import { MenuIcon, XIcon } from '@lucide/vue'
  import { computed, ref, watch } from 'vue'

  import { useRoute } from '#imports'

  import { BOTON, HAY_CUENTAS, MENU } from '@/assets/estudio'
  import Container from '@/design-system/atoms/Container.vue'
  import Icon from '@/design-system/atoms/Icon.vue'
  import Marca from '@/design-system/molecules/Marca.vue'
  import { Button } from '@/design-system/primitives/button'
  import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/design-system/primitives/sheet'
  import { signInPath } from '@/lib/clientportal'

  const { signedIn } = useMember()
  const adentro = computed(() => HAY_CUENTAS && signedIn.value)
  const route = useRoute()
  const cuenta = computed(() => (adentro.value ? { texto: 'Mi cuenta', ruta: '/cuenta' } : { texto: 'Entrar', ruta: signInPath('/cuenta') }))
  const abierto = ref(false)
  watch(() => route.fullPath, () => { abierto.value = false })
</script>

<template>
  <header class="bg-band text-band-foreground sticky top-0 z-40">
    <Container class="flex h-18 items-center gap-6">
      <NuxtLink to="/" class="focus-visible:outline-band-foreground -m-2 rounded-md p-2 outline-offset-2" aria-label="Unbroken Studio, inicio">
        <Marca class="w-24" />
      </NuxtLink>
      <nav aria-label="Principal" class="hidden flex-1 items-center gap-1 lg:flex">
        <NuxtLink
          v-for="m in MENU"
          :key="m.ruta"
          :to="m.ruta"
          class="focus-visible:outline-band-foreground hover:text-band-foreground text-band-foreground/75 aria-[current=page]:text-band-foreground rounded-md px-3 py-3 font-medium underline-offset-8 aria-[current=page]:underline aria-[current=page]:decoration-2"
        >
          {{ m.texto }}
        </NuxtLink>
      </nav>
      <div class="ml-auto flex items-center gap-2">
        <Button v-if="HAY_CUENTAS" :variant="adentro ? 'band' : 'band-outline'" size="sm" as-child>
          <NuxtLink :to="cuenta.ruta">{{ cuenta.texto }}</NuxtLink>
        </Button>
        <Button v-if="!adentro" variant="band" size="sm" class="hidden lg:inline-flex" as-child>
          <NuxtLink to="/clase-de-prueba">{{ BOTON.prueba }}</NuxtLink>
        </Button>
        <Sheet v-model:open="abierto">
          <SheetTrigger as-child>
            <Button variant="band-ghost" size="icon" class="-mr-3 lg:hidden" aria-label="Abrir menú"><Icon :icon="MenuIcon" size="lg" class="size-7" /></Button>
          </SheetTrigger>
          <SheetContent side="right" :show-close-button="false" class="bg-band text-band-foreground gap-0 border-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
            <div class="flex h-18 items-center justify-between px-4 sm:px-6">
              <SheetTitle class="text-band-foreground"><Marca class="w-24" /></SheetTitle>
              <SheetDescription class="sr-only">Menú de la página</SheetDescription>
              <SheetClose as-child>
                <Button variant="band-ghost" size="icon" class="-mr-3" aria-label="Cerrar menú"><Icon :icon="XIcon" size="lg" class="size-7" /></Button>
              </SheetClose>
            </div>
            <nav aria-label="Menú" class="flex flex-1 flex-col overflow-y-auto px-4 pt-4 sm:px-6">
              <NuxtLink
                v-for="m in [...MENU, { texto: 'Kids', ruta: '/kids' }, { texto: 'Contacto', ruta: '/contacto' }]"
                :key="m.ruta"
                :to="m.ruta"
                class="font-heading border-band-foreground/20 focus-visible:outline-band-foreground border-b py-3.5 text-2xl font-extrabold tracking-tight"
                @click="abierto = false"
              >
                {{ m.texto }}
              </NuxtLink>
            </nav>
            <div class="grid gap-3 p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6">
              <Button v-if="HAY_CUENTAS" variant="band-outline" as-child @click="abierto = false"><NuxtLink :to="cuenta.ruta">{{ cuenta.texto }}</NuxtLink></Button>
              <Button variant="band" as-child @click="abierto = false">
                <NuxtLink :to="adentro ? '/agenda' : '/clase-de-prueba'">{{ adentro ? BOTON.agenda : BOTON.prueba }}</NuxtLink>
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </Container>
  </header>
</template>
