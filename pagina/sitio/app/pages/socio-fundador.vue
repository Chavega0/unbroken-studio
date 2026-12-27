<script setup lang="ts">
  import { BOTON, FUNDADOR } from '@/assets/estudio'
  import { hayFundador, textoFecha } from '@/assets/fechas'
  import { Button } from '@/design-system/primitives/button'
  import BotonPlan from '@/features/estudio/BotonPlan.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Oferta from '@/features/estudio/Oferta.vue'

  pagina({
    titulo: 'Socio fundador | Unbroken Studio',
    descripcion: 'El mismo precio por doce meses, guantes incluidos y garantía. Cincuenta lugares para quienes abren Unbroken Studio con nosotros.',
  })
  const abierto = hayFundador()
</script>

<template>
  <Oferta
    v-if="abierto"
    plan="fundador"
    imagen="logo-cuero"
    titulo="Sé socio fundador."
    :texto="`Son ${FUNDADOR.lugares} lugares, hasta el ${textoFecha(FUNDADOR.hasta)}. Tu precio no cambia en doce meses.`"
    nota="Ven ocho veces en tus primeras cuatro semanas. Si el sistema no es para ti, te devolvemos la inscripción."
  >
    <BotonPlan plan="fundador" negro :prueba="BOTON.prueba" />
  </Oferta>
  <Encabezado v-else titulo="Los lugares de socio fundador ya se ocuparon." texto="Hay otros planes para entrenar con nosotros.">
    <Button variant="band" size="lg" as-child><NuxtLink to="/planes">Ver planes</NuxtLink></Button>
  </Encabezado>
</template>
