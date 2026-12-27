import { computed, defineComponent, h, ref } from 'vue'

import { entro, espera, google, sesion } from './ejemplo.js'

export const CpPortalRoot = defineComponent((_, { slots }) => () => slots.default?.())
export const CpGoogleSignIn = defineComponent(() => () => (google ? h('div', { style: 'height:44px;border:1px solid;border-radius:4px;display:grid;place-items:center' }, 'Google') : null))
export const CpCaptcha = defineComponent(() => () => null)
const captcha = { captchaRequired: computed(() => false), verifyCaptcha() {}, resetCaptcha() {} }

export const useMember = () => ({
  signedIn: entro, member: computed(() => sesion.value), status: computed(() => (entro.value ? 'ready' : 'empty')), error: computed(() => null),
  signOut: async () => { sesion.value = null; localStorage.setItem('vista', '{"quien":"visita"}') },
})
export const usePortal = () => ({ portal: computed(() => null) })

function accion() {
  const n = ref(0)
  return { pending: computed(() => n.value > 0), corre: async f => { n.value++; try { await espera(); return await f() } finally { n.value-- } } }
}
const fuerte = p => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^\w\s]/.test(p)
const passwordIssue = p => (!p ? 'required' : p.length < 8 ? 'tooShort' : /\s/.test(p) ? 'hasSpaces' : fuerte(p) ? null : 'weak')

export function useSignIn() {
  const { pending, corre } = accion()
  return { ...captcha, pending, signIn: (email, password) => corre(() => {
    if (password === 'mal') throw new Error('Invalid credentials')
    sesion.value = { name: 'Sofía Ejemplo', email, avatar: '', slug: '', title: '' }
    return { status: 'signedIn', email: '' }
  }) }
}
export function useSignUp() {
  const { pending, corre } = accion()
  const datos = ref(null)
  const requestCode = i => corre(() => {
    const mal = passwordIssue(i.password)
    if (mal) throw new Error('Password is too weak')
    if (i.email.startsWith('ya@')) throw new Error('User already exists')
    datos.value = i
    return 'codeSent'
  })
  return {
    ...captcha, pending, passwordIssue, requestCode, resendCode: () => corre(() => 'codeSent'),
    email: computed(() => datos.value?.email ?? ''), codeSent: computed(() => datos.value !== null), canResend: computed(() => true),
    verifyCode: codigo => corre(() => {
      if (codigo === '000000') throw new Error('Invalid OTP')
      sesion.value = { name: datos.value.name, email: datos.value.email, avatar: '', slug: '', title: '' }
      return { status: 'signedIn', email: '' }
    }),
  }
}
export function useForgotPassword() {
  const { pending, corre } = accion()
  return { ...captcha, pending, requestReset: () => corre(() => 'emailSent') }
}
export function useResetPassword() {
  const { pending, corre } = accion()
  const vive = new URLSearchParams(location.search).has('token')
  return { status: computed(() => (vive ? 'ready' : 'empty')), error: computed(() => null), pending, passwordIssue, reset: () => corre(() => 'reset') }
}
export function useSetPassword() {
  const { pending, corre } = accion()
  return { ...captcha, pending, email: computed(() => ''), setPassword: () => corre(() => ({ status: 'signedIn', email: '' })) }
}
export function useProfileConfirmation() {
  const { pending, corre } = accion()
  return { values: computed(() => ({ name: '', slug: '', title: '' })), status: computed(() => 'ready'), error: computed(() => null), pending, slugIssue: () => null, confirm: () => corre(() => ({ status: 'signedIn', email: '' })) }
}
export const useSignInWithLink = () => ({ pending: computed(() => false), signInWithLink: async () => ({ status: 'signedIn', email: '' }) })
