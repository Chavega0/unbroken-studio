import { computed, ref } from 'vue'

import { entro, espera, sesion, telefono } from './ejemplo.js'

const nada = computed(() => null)
const ocupado = ref(false)
const corre = async f => { ocupado.value = true; await espera(); ocupado.value = false; f() }
export const useProfile = () => ({
  profile: computed(() => (entro.value ? { fullName: sesion.value.name } : null)), status: computed(() => 'ready'), error: nada, refresh: async () => undefined, saving: computed(() => ocupado.value), validate: () => ({}),
  saveProfile: c => corre(() => { sesion.value = { ...sesion.value, name: c.fullName } }),
})
export const useSocialLinks = () => ({
  socials: computed(() => (entro.value ? { phoneCountry: 'MX', phone: telefono.value, phoneVisible: false } : null)), status: computed(() => 'ready'), error: nada, refresh: async () => undefined, saving: computed(() => ocupado.value), validate: () => ({}),
  saveSocialLinks: c => corre(() => { telefono.value = c.phone }),
})
export const usePasswordChange = () => ({
  validate: f => ({ ...(f.currentPassword ? {} : { currentPassword: 'x' }), ...(f.newPassword.length >= 8 ? {} : { newPassword: 'x' }), ...(f.newPassword === f.confirmPassword ? {} : { confirmPassword: 'x' }) }),
  canSubmit: () => true, changePassword: () => corre(() => undefined), pending: computed(() => ocupado.value),
})
