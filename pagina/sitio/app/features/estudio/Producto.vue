<script setup lang="ts">
  import { HAY_CUENTAS, type Producto } from '@/assets/estudio'
  import { Button } from '@/design-system/primitives/button'

  /** Un producto: su foto, o su nombre en grande mientras no haya foto real. */
  withDefaults(defineProps<{ producto: Producto; alto?: boolean; sinNota?: boolean }>(), { alto: false, sinNota: false })
</script>

<template>
  <article class="flex flex-col" :class="alto ? 'h-full' : ''">
    <div class="overflow-hidden rounded-xl" :class="alto ? 'min-h-0 flex-1' : ''">
      <img v-if="producto.foto" :src="producto.foto" :alt="producto.nombre" width="720" height="900" loading="lazy" class="bg-muted aspect-4/5 w-full object-cover" :class="alto ? 'lg:aspect-auto lg:h-full' : ''" >
      <div
        v-else
        class="font-heading flex aspect-4/5 items-end p-4 text-[clamp(1.5rem,5.4vw,2.25rem)] leading-[1.05] font-extrabold tracking-tight sm:p-6 lg:text-[clamp(1.5rem,2.3vw,2.25rem)]"
        :class="producto.nombre === 'Guantes' ? 'bg-band text-band-foreground' : 'ring-foreground rounded-xl ring-2 ring-inset'"
        aria-hidden="true"
      >
        {{ producto.nombre }}
      </div>
    </div>
    <div class="flex items-start justify-between gap-4 pt-3">
      <div>
        <h3 :class="producto.foto ? 'font-semibold' : 'sr-only'">{{ producto.nombre }}</h3>
        <p v-if="producto.precio || !sinNota" class="text-muted-foreground text-[0.9375rem]">{{ producto.precio ?? producto.como }}</p>
      </div>
      <Button v-if="HAY_CUENTAS && producto.liga" size="sm" as-child><a :href="producto.liga">Comprar</a></Button>
    </div>
  </article>
</template>
