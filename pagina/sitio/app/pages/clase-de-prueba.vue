<script setup lang="ts">
  import { APERTURA, HAY_CUENTAS, HAY_FECHA } from '@/assets/estudio'
  import Prueba from '@/features/cuenta/Prueba.vue'
  import Apertura from '@/features/estudio/Apertura.vue'
  import Llegada from '@/features/estudio/Llegada.vue'
  import { pagina } from '@/features/estudio/pagina'

  pagina({
    titulo: 'Tu primera clase es gratis | Unbroken Studio',
    descripcion: `Una hora de box, muay thai y kickboxing a tu nivel, en Coyoacán. Te prestamos guantes. ${HAY_FECHA ? 'Elige tu día y tu hora' : APERTURA}.`,
  })
  const DATOS = [
    { dato: '12 HITs en 60 minutos', nota: 'Puños, patadas, rodillazos y acondicionamiento.' },
    { dato: 'Te prestamos guantes', nota: 'Trae ropa cómoda y agua.' },
    { dato: 'El sparring es opcional', nota: 'Las ganas, no.' },
  ] as const
</script>

<template>
  <Llegada titulo="Tu primera clase es gratis." texto="Es una hora, a tu nivel y con un coach que no te suelta." guantes="guantes-par" :datos="DATOS"><Prueba v-if="HAY_CUENTAS" /><Apertura v-else /></Llegada>
</template>
