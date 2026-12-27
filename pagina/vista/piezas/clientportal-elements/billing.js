import { computed, ref } from 'vue'

import { alRato, conPlan, entro, espera, quien, sesion } from './ejemplo.js'

const estado = ref('locked')
const mandando = ref(false)
const revisando = ref(false)
export const useBillingAccess = () => ({
  captchaRequired: computed(() => false), verifyCaptcha() {}, resetCaptcha() {},
  state: computed(() => (entro.value ? estado.value : 'signedOut')), unlocked: computed(() => estado.value === 'unlocked'), email: computed(() => sesion.value?.email ?? ''),
  isSending: computed(() => mandando.value), isVerifying: computed(() => revisando.value),
  async requestCode() { mandando.value = true; await espera(); mandando.value = false; estado.value = 'codeSent'; return 'codeSent' },
  async verifyCode(c) { revisando.value = true; await espera(); revisando.value = false; if (c === '000000') throw new Error('Invalid OTP'); estado.value = 'unlocked' },
})
const hojas = { page: computed(() => 1), pageCount: computed(() => 1), total: computed(() => 1), setPage() {}, pageSize: ref(10), pageSizes: [10], search: ref('') }
const planes = ref(conPlan
  ? [{ id: 'sub-1', name: quien === 'kids' ? 'Plan Kids' : 'Plan Comercial', source: '', state: 'active', price: { amount: quien === 'kids' ? 1300 : 1800, currency: 'MXN' }, startedAt: '2027-01-04T18:00:00Z', can: { cancel: true, updatePayment: true } }]
  : [])
const abierta = lista => {
  const listo = alRato(500)
  return { ...hojas, items: computed(() => (estado.value === 'unlocked' && listo.value ? lista.value : [])), status: computed(() => (estado.value !== 'unlocked' || !listo.value ? 'loading' : lista.value.length ? 'ready' : 'empty')), error: computed(() => null), locked: computed(() => estado.value !== 'unlocked'), refresh: async () => undefined }
}
export const useSubscriptions = () => ({
  ...abierta(planes), cancelingId: computed(() => null),
  loadDetail: async id => { await espera(); return { id, name: '', state: 'active', nextInvoiceAt: '2027-02-04T18:00:00Z', orderId: '', sourceType: '', sourceId: '', pageUrl: '' } },
  cancel: async id => { await espera(); planes.value = planes.value.map(p => (p.id === id ? { ...p, state: 'canceled', can: { cancel: false, updatePayment: false } } : p)) },
  openUpdatePayment: async () => undefined,
})
const pagos = ref(conPlan ? [{ id: 'p1', name: 'Inscripción y primer mes', source: '', provider: '', state: 'succeeded', amount: { amount: quien === 'kids' ? 2300 : 2800, currency: 'MXN' }, createdAt: '2027-01-04T18:00:00Z' }] : [])
export const useTransactions = () => ({ ...abierta(pagos), loadDetail: async () => pagos.value[0] })
export const usePaymentMethods = () => ({ ...abierta(ref([])), remove: async () => undefined, removingId: computed(() => null) })
export const useBillingDetails = () => ({ details: computed(() => null), status: computed(() => 'empty'), error: computed(() => null), locked: computed(() => true), refresh: async () => undefined })
