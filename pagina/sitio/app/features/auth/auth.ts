import type { PasswordIssue } from '@ghl/clientportal-elements/clientportal'

import { textoDia, textoHora } from '@/assets/fechas'

/**
 * A dónde va quien ya entró: a la página que le pidió entrar (`?redirect=`), si es de este sitio; si no, a su cuenta.
 * Nunca a otro sitio: `//otro.example` y `https://…` van a su cuenta.
 */
export function afterSignIn(redirect: unknown): string {
  const path = Array.isArray(redirect) ? redirect[0] : redirect
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.startsWith('/\\') ? path : '/cuenta'
}

/** Lo que la plataforma contesta en inglés, dicho en español. */
const MOTIVOS: readonly (readonly [RegExp, string])[] = [
  [/too many|rate limit|try again (later|in)/i, 'Fueron muchos intentos. Espera unos minutos y vuelve a intentar.'],
  [/already (exist|registered|in use|taken)|user exists/i, 'Ya hay una cuenta con ese correo. Entra con tu contraseña o pide una nueva.'],
  [/(code|otp).*(expired|invalid|incorrect|wrong)|(expired|invalid|incorrect|wrong).*(code|otp)/i, 'Ese código no es o ya venció. Revísalo o pide otro.'],
  [/(password|credential).*(invalid|incorrect|wrong|match)|(invalid|incorrect|wrong).*(password|credential)|unauthori[sz]ed/i, 'El correo o la contraseña no coinciden.'],
  [/not found|no (user|account)|does ?n.t exist/i, 'No encontramos una cuenta con ese correo. Crea la tuya.'],
  [/network|fetch|timeout|timed out|offline/i, 'No hay conexión. Revisa tu internet y vuelve a intentar.'],
]

/** Por qué no se pudo, en español: lo que dice la plataforma si se reconoce; si no, `fallback`. */
export function failureOf(error: unknown, fallback: string): string {
  const mensaje = error instanceof Error ? error.message : typeof error === 'string' ? error : ''
  return MOTIVOS.find(([forma]) => forma.test(mensaje))?.[1] ?? fallback
}

/** Para qué crea su cuenta quien llegó desde una clase o desde un plan. */
export function motivoDe(redirect: unknown): string {
  const ruta = afterSignIn(redirect)
  const [, fecha, hora] = /[?&]clase=(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(ruta) ?? []
  if (fecha && hora) return `Para apartar ${ruta.startsWith('/kids') ? 'su' : 'tu'} lugar del ${textoDia(fecha)}, ${textoHora(hora)}.`
  if (/^\/(planes|2x1|socio-fundador|kids)/.test(ruta) && !ruta.endsWith('#aparta')) return 'Para que tu plan quede a tu nombre.'
  return ''
}

/** The hint under a new password, for each reason the portal refuses one. */
export const PASSWORD_HINT: Record<PasswordIssue, string> = {
  required: 'Escribe una contraseña.',
  tooShort: 'Usa ocho caracteres o más.',
  hasSpaces: 'Escríbela sin espacios.',
  weak: 'Lleva mayúscula, minúscula, un número y un símbolo.',
}
