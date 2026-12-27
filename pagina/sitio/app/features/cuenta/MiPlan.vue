<script setup lang="ts">
  import { useTransactions, type BillingSubscription } from '@ghl/clientportal-elements/billing'
  import { ref, watch } from 'vue'
  import { toast } from 'vue-sonner'

  import { fechaDe, textoFecha } from '@/assets/fechas'
  import Text from '@/design-system/atoms/Text.vue'
  import ErrorState from '@/design-system/molecules/ErrorState.vue'
  import {
    AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
  } from '@/design-system/primitives/alert-dialog'
  import { Button } from '@/design-system/primitives/button'
  import { Skeleton } from '@/design-system/primitives/skeleton'

  import CodigoPlan from './CodigoPlan.vue'
  import { usePlan } from './plan'
  import Recepcion from './Recepcion.vue'

  /** El plan y los pagos, como los tiene Go High Level. A quien apenas empieza se le enseñan los planes. */
  defineProps<{ socio: boolean }>()
  const pide = ref(false)
  const plan = usePlan()
  const { abierto, cargando } = plan
  const { items, status, refresh, cancel, cancelingId, openUpdatePayment, loadDetail } = plan.suscripciones
  const { items: pagos } = useTransactions()

  const ESTADO: Record<string, string> = { active: 'Al corriente', trialing: 'Activo', past_due: 'Pago pendiente', unpaid: 'Pago pendiente', paused: 'En pausa', canceled: 'Cancelado', cancelled: 'Cancelado', incomplete: 'Por confirmar' }
  const PAGO: Record<string, string> = { succeeded: 'Pagado', paid: 'Pagado', pending: 'En proceso', failed: 'No pasó', refunded: 'Devuelto' }
  const dinero = (m: { amount: number; currency: string }) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: m.currency || 'MXN', maximumFractionDigits: 0 }).format(m.amount)

  const siguiente = ref<Record<string, string>>({})
  watch(items, async lista => {
    for (const s of lista) {
      if (s.state !== 'active' || s.id in siguiente.value) continue
      const d = await loadDetail(s.id).catch(() => null)
      siguiente.value = { ...siguiente.value, [s.id]: d?.nextInvoiceAt ? textoFecha(fechaDe(d.nextInvoiceAt)) : '' }
    }
  }, { immediate: true })

  async function cancela(s: BillingSubscription) {
    try {
      await cancel(s.id)
      toast('Cancelamos tu plan. Ya no se te cobra.')
    } catch {
      toast('No se pudo cancelar. Vuelve a intentar o avísanos en recepción.')
    }
  }
  async function tarjeta(s: BillingSubscription) {
    try {
      await openUpdatePayment(s.id)
    } catch {
      toast('No se pudo abrir. Revisa que tu navegador permita ventanas nuevas.')
    }
  }
</script>

<template>
  <div v-if="!abierto && !socio && !pide">
    <Text>Cuando te inscribas, aquí ves tu plan y tus pagos.</Text>
    <div class="mt-6 flex flex-wrap gap-3">
      <Button as-child><NuxtLink to="/planes">Ver planes</NuxtLink></Button>
      <Button variant="outline" @click="pide = true">Ya tengo plan</Button>
    </div>
  </div>
  <CodigoPlan v-else-if="!abierto" :plan="plan" para="para enseñarte tu plan y tus pagos" />
  <div v-else-if="cargando" class="grid gap-3" role="status" aria-label="Cargando"><Skeleton class="h-24 w-full" /><Skeleton class="h-12 w-full" /></div>
  <ErrorState v-else-if="status === 'error'" title="No pudimos ver tu plan" message="Revisa tu conexión." @retry="refresh" />
  <div v-else-if="!items.length">
    <Text>Todavía no hay un plan con tu correo. Si pagaste en recepción o con otro correo, lo revisamos contigo.</Text>
    <div class="mt-5 flex flex-wrap items-center gap-3"><Button as-child><NuxtLink to="/planes">Ver planes</NuxtLink></Button></div>
    <div class="mt-5"><Recepcion mensaje="Hola, tengo una duda de mi plan en Unbroken Studio." variante="outline" /></div>
  </div>
  <div v-else>
    <div v-for="s in items" :key="s.id" class="border-border border-b py-5 first:pt-0">
      <div class="flex items-baseline justify-between gap-4"><p class="font-heading text-xl font-extrabold">{{ s.name }}</p><p class="font-semibold tabular-nums">{{ dinero(s.price) }}</p></div>
      <p class="text-muted-foreground mt-1">{{ ESTADO[s.state] ?? s.state }}<template v-if="siguiente[s.id]">. Tu siguiente cobro es el {{ siguiente[s.id] }}.</template></p>
      <div class="mt-3 flex flex-wrap gap-x-6">
        <Button v-if="s.can.updatePayment" variant="link" class="h-auto min-h-11 px-0" @click="tarjeta(s)">Cambiar mi tarjeta</Button>
        <AlertDialog v-if="s.can.cancel">
          <AlertDialogTrigger as-child><Button variant="link" class="h-auto min-h-11 px-0" :disabled="cancelingId === s.id">Cancelar mi plan</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle class="font-heading text-xl font-extrabold">¿Cancelamos tu plan?</AlertDialogTitle>
              <AlertDialogDescription class="text-foreground text-base leading-relaxed">Dejamos de cobrarte {{ s.name }}. Tus HITs se conservan y, si regresas, no vuelves a pagar inscripción.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Conservarlo</AlertDialogCancel><Button @click="cancela(s)">Cancelar mi plan</Button></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
    <template v-if="pagos.length">
      <h3 class="mt-8 font-semibold">Tus pagos</h3>
      <ul class="mt-2">
        <li v-for="p in pagos" :key="p.id" class="grid grid-cols-[1fr_auto] gap-x-4 py-2"><span>{{ p.createdAt ? textoFecha(fechaDe(p.createdAt)) : p.name }}<span class="text-muted-foreground">, {{ PAGO[p.state] ?? p.state }}</span></span><span class="tabular-nums">{{ dinero(p.amount) }}</span></li>
      </ul>
    </template>
  </div>
</template>
