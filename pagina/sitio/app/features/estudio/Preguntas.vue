<script setup lang="ts">
  import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/design-system/primitives/accordion'

  defineProps<{ preguntas: readonly { readonly p: string; readonly r: string }[] }>()
</script>

<template>
  <Accordion type="single" collapsible class="border-border border-y">
    <AccordionItem v-for="x in preguntas" :key="x.p" :value="x.p">
      <AccordionTrigger class="py-5 text-lg font-semibold">{{ x.p }}</AccordionTrigger>
      <AccordionContent class="max-w-[62ch] pb-6 text-base leading-relaxed">{{ x.r }}</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
