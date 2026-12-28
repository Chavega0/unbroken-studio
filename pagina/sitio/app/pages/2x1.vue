<script setup lang="ts">
  import { BOTON } from '@/assets/estudio'
  import BotonPlan from '@/features/estudio/BotonPlan.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Oferta from '@/features/estudio/Oferta.vue'

  pagina({
    titulo: '2x1 | Inscríbanse juntos | Unbroken Studio',
    descripcion: 'Dos personas que se inscriben juntas pagan $1,299 al mes cada quien, con clases ilimitadas de box, muay thai y kickboxing en Coyoacán.',
  })
</script>

<template>
  <Oferta plan="2x1" imagen="guantes-dos" titulo="Inscríbanse juntos." texto="Tú y alguien más entrenan por $1,299 al mes cada quien.">
    <BotonPlan plan="2x1" negro :prueba="BOTON.prueba" />
  </Oferta>
</template>
