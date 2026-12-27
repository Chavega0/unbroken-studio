<script setup lang="ts">
  import { HAY_CUENTAS, type Producto } from '@/assets/estudio'
  import { Button } from '@/design-system/primitives/button'

  /** Un producto con su foto real. */
  withDefaults(defineProps<{ producto: Producto; sinNota?: boolean }>(), { sinNota: false })
</script>

<template>
  <article>
    <div class="overflow-hidden rounded-2xl"><img :src="producto.foto ?? ''" :alt="producto.nombre" width="720" height="900" loading="lazy" class="bg-muted aspect-4/5 w-full object-cover" ></div>
    <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 pt-5">
      <div>
        <h3 class="font-heading text-xl font-extrabold tracking-tight sm:text-3xl">{{ producto.nombre }}</h3>
        <p v-if="producto.precio || !sinNota" class="text-muted-foreground mt-1 sm:text-lg">{{ producto.precio ?? producto.como }}</p>
      </div>
      <Button v-if="HAY_CUENTAS && producto.liga" as-child><a :href="producto.liga">Comprar</a></Button>
    </div>
  </article>
</template>
