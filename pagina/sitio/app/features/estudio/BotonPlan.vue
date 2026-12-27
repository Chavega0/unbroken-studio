<script setup lang="ts">
  import { useMember } from '@ghl/clientportal-elements/clientportal'
  import { computed } from 'vue'

  import { useRoute } from '#imports'

  import { HAY_CUENTAS, PLANES, type ClavePlan } from '@/assets/estudio'
  import { Button } from '@/design-system/primitives/button'
  import { signUpPath } from '@/lib/clientportal'

  /**
   * Abre la liga de pago del plan con el nombre y el correo de la cuenta, para que el pago quede a
   * nombre de esa persona. Sin cuenta, primero la crea. Mientras no hay liga, lleva a la clase de prueba.
   */
  const props = withDefaults(defineProps<{ plan: ClavePlan; negro?: boolean; prueba?: string }>(), { negro: false, prueba: '' })
  const { signedIn, member } = useMember()
  const route = useRoute()
  const plan = computed(() => PLANES[props.plan])
  const liga = computed(() => {
    if (!HAY_CUENTAS || !plan.value.liga) return null
    const u = new URL(plan.value.liga)
    const [nombre = '', ...apellidos] = (member.value?.name ?? '').trim().split(/\s+/)
    if (nombre) u.searchParams.set('firstName', nombre)
    if (apellidos.length) u.searchParams.set('lastName', apellidos.join(' '))
    if (member.value?.email) u.searchParams.set('email', member.value.email)
    return u.href
  })
  const variante = computed(() => (props.negro ? 'band' : 'default'))
</script>

<template>
  <Button v-if="liga && signedIn" :variant="variante" size="lg" class="w-full sm:w-auto" as-child><a :href="liga">{{ plan.boton }}</a></Button>
  <Button v-else-if="liga" :variant="variante" size="lg" class="w-full sm:w-auto" as-child><NuxtLink :to="signUpPath(`${route.path}#${plan.clave}`)">{{ plan.boton }}</NuxtLink></Button>
  <Button v-else-if="prueba" :variant="variante" size="lg" class="w-full sm:w-auto" as-child><NuxtLink :to="plan.clave === 'kids' ? '/kids' : '/clase-de-prueba'">{{ prueba }}</NuxtLink></Button>
</template>
