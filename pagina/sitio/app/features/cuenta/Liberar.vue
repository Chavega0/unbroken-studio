<script setup lang="ts">
  import { ref } from 'vue'
  import { toast } from 'vue-sonner'

  import { textoHora, textoLargo } from '@/assets/fechas'
  import {
    AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
  } from '@/design-system/primitives/alert-dialog'
  import { Button } from '@/design-system/primitives/button'

  import type { MiClase } from './citas'
  import { useCancelar } from './lugares'

  /** Pregunta antes de liberar un lugar. */
  const props = withDefaults(defineProps<{ clase: MiClase; prueba?: boolean; abre: (cita: MiClase['cita']) => void }>(), { prueba: false })
  const emit = defineEmits<{ listo: [] }>()
  const { cancela, cancelando } = useCancelar(props.abre)
  const abierto = ref(false)

  async function libera() {
    try {
      const como = await cancela(props.clase)
      abierto.value = false
      if (como === 'listo') toast('Liberamos tu lugar.')
      emit('listo')
    } catch {
      toast('No se pudo liberar tu lugar. Vuelve a intentar.')
    }
  }
</script>

<template>
  <AlertDialog v-model:open="abierto">
    <AlertDialogTrigger as-child><Button variant="link" class="h-auto min-h-11 px-0"><slot>Cancelar</slot></Button></AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle class="font-heading text-xl font-extrabold">¿Liberamos tu lugar?</AlertDialogTitle>
        <AlertDialogDescription class="text-foreground text-base leading-relaxed">
          {{ textoLargo(clase.fecha) }}, {{ textoHora(clase.hora) }}. {{ prueba ? 'Después puedes elegir otro día.' : 'Alguien más podrá usarlo.' }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Conservarlo</AlertDialogCancel>
        <Button :disabled="cancelando" @click="libera">Liberar mi lugar</Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
