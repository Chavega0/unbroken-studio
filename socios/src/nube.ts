// La app real: el login lo lleva Supabase y todo lo demás pasa por una sola dirección, /api/accion.
import { AuthClient, isAuthApiError, isAuthRetryableFetchError } from '@supabase/auth-js'
import { Fallo, LEE, type Accion, type Cliente, type Dato } from './cliente.ts'

const env = import.meta.env as Record<string, string | undefined>
const SESION = 'ubkn-sesion', GUARDADO = 'ubkn-guardado', RELOJ = 'ubkn-reloj', FUENTE = 'ubkn-fuente'
/** Se guardan en el celular para que el pase abra sin internet. */
const RECUERDA = new Set<Accion>(['miCuenta', 'panel', 'clases'])

const caja = {
  lee(k: string) { try { return localStorage.getItem(k) } catch { return null } },
  pon(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* sin espacio o sin permiso: la app sigue igual */ } },
  quita(k: string) { try { localStorage.removeItem(k) } catch { /* igual */ } },
}
const SIN_RED = () => new Fallo('No hay conexión. Revisa tu internet e intenta otra vez.', 'red')

export function nube(): Cliente {
  const auth = new AuthClient({
    url: `${env.VITE_SUPABASE_URL}/auth/v1`, headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY! }, storageKey: SESION, flowType: 'pkce', detectSessionInUrl: false, persistSession: true, autoRefreshToken: true,
  })
  // Si el correo trae un enlace en lugar del código, también sirve: regresa aquí con ?code= y abre la sesión en el navegador donde se pidió.
  const vino = new URLSearchParams(location.search), flujo = vino.get('sb_flow_id')
  let enlace = vino.get('code')
  let guardado: Record<string, unknown> = {}
  try { guardado = JSON.parse(caja.lee(GUARDADO) ?? '{}') as Record<string, unknown> } catch { /* vacío */ }
  let desfase = Number(caja.lee(RELOJ) ?? 0) || 0, conectado = true, ultima = 0
  const oyentes = new Set<() => void>(), deRed = new Set<() => void>()
  const cambio = () => { ultima = Date.now(); for (const f of [...oyentes]) f() }
  const red = (si: boolean) => { if (si !== conectado) { conectado = si; for (const f of [...deRed]) f() } }
  const olvida = () => { guardado = {}; caja.quita(GUARDADO) }
  const llaveDe = (accion: string, datos: object) => accion + JSON.stringify(datos)

  window.addEventListener('online', cambio)
  window.addEventListener('pageshow', (e) => { if (e.persisted) cambio() })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - ultima > 20_000) cambio() })

  async function token(): Promise<string | null> {
    const { data, error } = await auth.getSession()
    if (error && isAuthRetryableFetchError(error)) throw SIN_RED()
    return data.session?.access_token ?? null
  }
  async function pide(accion: Accion, datos: Record<string, unknown>) {
    const t = accion === 'vitrina' ? null : await token()
    if (accion !== 'vitrina' && !t) throw new Fallo('Entra con tu cuenta.', 'entra')
    const t0 = Date.now()
    let r: Response
    try {
      r = await fetch('/api/accion', { method: 'POST', body: JSON.stringify({ accion, datos }), headers: { 'content-type': 'application/json', ...(t ? { authorization: `Bearer ${t}` } : {}) }, signal: AbortSignal.timeout(20_000) })
    } catch { throw SIN_RED() }
    const x = (await r.json().catch(() => null)) as { mensaje?: string; codigo?: string; ahora?: string } | null
    if (!r.ok) {
      if (r.status === 502 || r.status === 503 || r.status === 504) throw SIN_RED()
      throw new Fallo(x?.mensaje ?? 'Algo falló. Intenta otra vez.', x?.codigo ?? 'falla')
    }
    // Si el reloj del celular está mal, el pase usa la hora del servidor.
    if (x && typeof x.ahora === 'string') {
      const d = Date.parse(x.ahora) - (t0 + Date.now()) / 2
      desfase = Math.abs(d) > 5000 ? Math.round(d) : 0
      caja.pon(RELOJ, String(desfase))
    }
    return x as unknown
  }

  return {
    demo: false,
    async llamar(accion, datos = {}) {
      const llave = llaveDe(accion, datos)
      try {
        const x = await pide(accion, datos)
        red(true)
        if (RECUERDA.has(accion)) { guardado[llave] = x; caja.pon(GUARDADO, JSON.stringify(guardado)) }
        if (!LEE.has(accion)) cambio()
        return x as Dato<typeof accion>
      } catch (e) {
        if (e instanceof Fallo && e.codigo === 'red') { red(false); if (llave in guardado) return guardado[llave] as Dato<typeof accion> }
        if (e instanceof Fallo && e.codigo === 'entra') { olvida(); await auth.signOut({ scope: 'local' }).catch(() => {}) }
        throw e
      }
    },
    previo: (accion, datos = {}) => guardado[llaveDe(accion, datos)] as Dato<typeof accion> | undefined,
    ahora: () => Date.now() + desfase,
    async sesion() {
      if (enlace) {
        const x = enlace
        enlace = null
        if (!(await auth.exchangeCodeForSession(x, flujo ? { flowId: flujo } : undefined)).error) { olvida(); return true }
      }
      if (!caja.lee(SESION)) return false
      if (llaveDe('miCuenta', {}) in guardado) return true
      try { return Boolean(await token()) } catch { return true }
    },
    async pideCodigo(correo) {
      const { error } = await auth.signInWithOtp({ email: correo, options: { shouldCreateUser: true, emailRedirectTo: location.origin } })
      if (!error) return null
      if (isAuthRetryableFetchError(error)) throw SIN_RED()
      if (error.status === 429) throw new Fallo('Acabas de pedir un código. Espera un minuto y pide otro.', 'espera')
      if (isAuthApiError(error) && error.status === 400) throw new Fallo('Revisa tu correo.', 'dato')
      throw new Fallo('No pudimos mandar el código. Intenta otra vez en un momento.', 'falla')
    },
    async entra(correo, codigo) {
      olvida()
      const { error } = await auth.verifyOtp({ email: correo, token: codigo, type: 'email' })
      if (!error) return
      if (isAuthRetryableFetchError(error)) throw SIN_RED()
      throw new Fallo(error.status === 429 ? 'Fueron muchos intentos. Espera unos minutos.' : 'Ese código no sirve. Revisa que sea el último que te llegó o pide otro.', 'codigo')
    },
    async sal() { olvida(); await auth.signOut({ scope: 'local' }).catch(() => {}); caja.quita(SESION) },
    abre(url) { location.assign(url) },
    suscribe(f) { oyentes.add(f); return () => { oyentes.delete(f) } },
    red: { hay: () => conectado, suscribe(f) { deRed.add(f); return () => { deRed.delete(f) } } },
    fuente: () => caja.lee(FUENTE),
    sitio: location.origin, whatsapp: env.VITE_WHATSAPP || null, tienda: env.VITE_TIENDA || null, privacidad: env.VITE_PRIVACIDAD || null,
  }
}

/** Con qué intención llegó: a probar, a inscribirse o de regreso de pagar. También guarda de qué anuncio vino. */
export type Llegada = 'prueba' | 'inscribirme' | 'pago' | 'oxxo' | 'despues' | 'tarjeta' | 'enlace' | null
export function llegada(): Llegada {
  const q = new URLSearchParams(location.search), utm = ['utm_source', 'utm_campaign', 'utm_content'].map((k) => q.get(k)).filter(Boolean).join(' / ')
  const fuente = utm || (q.get('fbclid') && 'Facebook o Instagram') || ((q.get('gclid') || q.get('wbraid') || q.get('gbraid')) && 'Google') || (q.get('ttclid') && 'TikTok') || q.get('de')
  if (fuente && !caja.lee(FUENTE)) caja.pon(FUENTE, fuente.slice(0, 200))
  const pago = q.get('pago')
  const r = q.has('prueba') ? 'prueba' : q.has('inscribirme') ? 'inscribirme' : pago === 'listo' ? 'pago' : pago === 'oxxo' || pago === 'despues' ? pago : q.has('tarjeta') ? 'tarjeta' : q.has('code') || q.has('error_code') ? 'enlace' : null
  if (location.search) history.replaceState(null, '', location.pathname + (r === 'enlace' ? '' : location.hash))
  return r
}
