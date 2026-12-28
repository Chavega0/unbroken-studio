<script setup lang="ts">
  import { BOTON, FUNDADOR, GARANTIA } from '@/assets/estudio'
  import { hayFundador, textoFecha } from '@/assets/fechas'
  import { Button } from '@/design-system/primitives/button'
  import BotonPlan from '@/features/estudio/BotonPlan.vue'
  import Encabezado from '@/features/estudio/Encabezado.vue'
  import { pagina } from '@/features/estudio/pagina'
  import Oferta from '@/features/estudio/Oferta.vue'

  pagina({
    titulo: 'Socio fundador | Unbroken Studio',
    descripcion: 'Sin inscripción, el mismo precio por doce meses y guantes incluidos. Cincuenta lugares para quienes abren Unbroken Studio con nosotros.',
  })
  const abierto = hayFundador()
</script>

<template>
  <Oferta
    v-if="abierto"
    plan="fundador"
    imagen="logo-cuero"
    titulo="Sé socio fundador."
    :texto="`Entras sin inscripción y tu precio no cambia en doce meses. Son ${FUNDADOR.lugares} lugares, hasta el ${textoFecha(FUNDADOR.hasta)}.`"
    :nota="GARANTIA ?? ''"
  >
    <BotonPlan plan="fundador" negro :prueba="BOTON.prueba" />
  </Oferta>
  <Encabezado v-else titulo="Los lugares de socio fundador ya se ocuparon." texto="Hay otros planes para entrenar con nosotros.">
    <Button variant="band" size="lg" as-child><NuxtLink to="/planes">Ver planes</NuxtLink></Button>
  </Encabezado>
</template>
