// La única puerta entre internet y los datos. Revisa quién pide, corre la regla que toca y responde.
import { AuthClient } from '@supabase/auth-js'
import Stripe from 'stripe'
import { fechaDe } from '../compartido/fechas.ts'
import { acciones, Aviso, tareas, type Cobrador, type Contexto, type Quien } from '../compartido/servicio.ts'
import type { Base } from '../compartido/tipos.ts'
import type { Entorno } from './entorno.ts'
import { enviaAvisos, ghlReal, type Ghl } from './ghl.ts'
import { basePostgres } from './postgres.ts'
import { atiende, cobradorStripe, sinStripe } from './stripe.ts'

interface Extra { base?: Base; stripe?: Stripe; ghl?: Ghl; ahora?: () => Date; espera?: (p: Promise<unknown>) => void }

const ESTADOS: Record<string, number> = { entra: 401, permiso: 403, repetido: 409 }
const json = (x: unknown, status = 200, h: Record<string, string> = {}) =>
  new Response(JSON.stringify(x ?? null), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } })
const falla = (donde: string, e: unknown) => console.error(JSON.stringify({ donde, error: e instanceof Error ? e.message : String(e), en: e instanceof Error ? e.stack?.split('\n')[1]?.trim() : undefined }))

/** Formas de entrar que demuestran que el correo es de quien entra: el código y el enlace. Una contraseña no lo demuestra. */
const DEL_CORREO = new Set(['otp', 'magiclink', 'email/signup'])
/** Comprueba la firma de la sesión de Supabase. */
function lector(url: string, llave: string) {
  const auth = new AuthClient({ url: url + '/auth/v1', headers: { apikey: llave }, persistSession: false, autoRefreshToken: false, detectSessionInUrl: false })
  return async (token: string): Promise<Quien | null> => {
    const { data } = await auth.getClaims(token)
    const c = data?.claims, amr = (c?.amr ?? []) as ({ method: string } | string)[]
    if (!c?.sub || !c.email || c.is_anonymous) return null
    if (!amr.some((x) => DEL_CORREO.has(typeof x === 'string' ? x : x.method))) return null
    return { user_id: c.sub, correo: String(c.email).toLowerCase() }
  }
}
function iguales(a: string, b: string) {
  let x = a.length ^ b.length
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length)
  return x === 0
}

export function crearApi(e: Entorno, x: Extra = {}) {
  if (!x.base && !e.DATABASE_URL) throw new Error('Falta DATABASE_URL')
  const base = x.base ?? basePostgres(e.DATABASE_URL!), ahora = x.ahora ?? (() => new Date())
  const stripe = x.stripe ?? (e.STRIPE_SECRET_KEY ? new Stripe(e.STRIPE_SECRET_KEY, { maxNetworkRetries: 2, timeout: 20_000 }) : null)
  const ghl = x.ghl ?? (e.GHL_TOKEN && e.GHL_LOCATION_ID ? ghlReal(e.GHL_TOKEN, e.GHL_LOCATION_ID) : null)
  const quien = e.VITE_SUPABASE_URL && e.VITE_SUPABASE_PUBLISHABLE_KEY ? lector(e.VITE_SUPABASE_URL, e.VITE_SUPABASE_PUBLISHABLE_KEY) : async () => null
  const cobradores = new Map<string, Cobrador>()
  const cobradorDe = (sitio: string) => {
    if (!stripe) return sinStripe
    if (!cobradores.has(sitio)) cobradores.set(sitio, cobradorStripe(stripe, base, sitio))
    return cobradores.get(sitio)!
  }
  const manda = async () => (ghl ? enviaAvisos(base, ghl, ahora, fechaDe(ahora())) : { enviados: 0, errores: 0 })
  const espera = (p: Promise<unknown>) => { const q = p.catch((err) => falla('avisos', err)); (x.espera ?? (() => {}))(q) }
  function contexto(sitio: string, q: Quien | null) {
    let hay = false
    const c: Contexto = { base, cobrador: cobradorDe(sitio), ahora, quien: q, luego: () => { hay = true } }
    return { c, alFinal: () => { if (hay && ghl) espera(manda()) } }
  }

  async function accion(r: Request, sitio: string) {
    if (r.method !== 'POST') return json({ mensaje: 'Usa POST.' }, 405)
    const crudo = await r.text()
    if (crudo.length > 150_000) return json({ mensaje: 'Eso es demasiado grande.', codigo: 'dato' }, 413)
    let d: { accion?: unknown; datos?: unknown }
    try { d = JSON.parse(crudo) } catch { return json({ mensaje: 'No se entendió la petición.', codigo: 'dato' }, 400) }
    const nombre = String(d?.accion ?? ''), f = Object.hasOwn(acciones, nombre) ? (acciones as Record<string, (c: Contexto, d: object) => Promise<unknown>>)[nombre]! : null
    if (!f) return json({ mensaje: 'Eso no existe. Recarga la página.', codigo: 'dato' }, 404)
    const token = /^Bearer (.+)$/.exec(r.headers.get('authorization') ?? '')?.[1]
    const q = token ? await quien(token) : null
    if (token && !q) return json({ mensaje: 'Tu sesión terminó. Entra otra vez.', codigo: 'entra' }, 401)
    const { c, alFinal } = contexto(sitio, q)
    try {
      return json(await f(c, d.datos && typeof d.datos === 'object' && !Array.isArray(d.datos) ? d.datos : {}))
    } catch (err) {
      if (err instanceof Aviso) return json({ mensaje: err.message, codigo: err.codigo }, ESTADOS[err.codigo] ?? 422)
      if ((err as { code?: string }).code === '23505') return json({ mensaje: 'Ese dato ya está registrado. Recarga la página.', codigo: 'repetido' }, 409)
      falla(nombre, err)
      return json({ mensaje: 'Algo falló de nuestro lado. Intenta otra vez.', codigo: 'falla' }, 500)
    } finally { alFinal() }
  }
  async function webhook(r: Request, sitio: string) {
    if (!stripe || !e.STRIPE_WEBHOOK_SECRET) return json({ mensaje: 'Stripe no está conectado.' }, 503)
    let evento: Stripe.Event
    try { evento = await stripe.webhooks.constructEventAsync(await r.text(), r.headers.get('stripe-signature') ?? '', e.STRIPE_WEBHOOK_SECRET) }
    catch { return json({ mensaje: 'Firma inválida.' }, 400) }
    const { c, alFinal } = contexto(sitio, null)
    // Si algo falla se responde 500 y Stripe lo vuelve a intentar.
    try { await atiende(c, stripe, evento); return json({ listo: true }) } catch (err) { falla('stripe ' + evento.type, err); return json({ mensaje: 'No se pudo atender.' }, 500) } finally { alFinal() }
  }
  async function reloj(r: Request, sitio: string) {
    if (!e.CRON_SECRET || !iguales(r.headers.get('authorization') ?? '', 'Bearer ' + e.CRON_SECRET)) return json({ mensaje: 'Sin permiso.' }, 401)
    await tareas(contexto(sitio, null).c)
    return json(await manda())
  }

  return async function atiendeTodo(r: Request): Promise<Response> {
    const u = new URL(r.url), ruta = u.searchParams.get('ruta') ?? u.pathname.replace(/^\/api\/?/, '')
    try {
      if (ruta === 'accion') return await accion(r, u.origin)
      if (ruta === 'stripe' && r.method === 'POST') return await webhook(r, u.origin)
      if (ruta === 'avisos') return await reloj(r, u.origin)
      // Horario, precios y lugares para la página principal
      if (ruta === 'vitrina') return json(await acciones.vitrina(contexto(u.origin, null).c), 200, { 'access-control-allow-origin': '*', 'cache-control': 'public, s-maxage=60, stale-while-revalidate=300' })
      if (ruta === 'salud') {
        const datos = await base.tx((t) => t.lista('ajustes')).then((a) => a.length === 1, () => false)
        return json({ datos, entrar: Boolean(e.VITE_SUPABASE_URL && e.VITE_SUPABASE_PUBLISHABLE_KEY), cobros: Boolean(stripe && e.STRIPE_WEBHOOK_SECRET), go_high_level: Boolean(ghl), revision_diaria: Boolean(e.CRON_SECRET) })
      }
      return json({ mensaje: 'Eso no existe.' }, 404)
    } catch (err) { falla(ruta, err); return json({ mensaje: 'Algo falló de nuestro lado. Intenta otra vez.', codigo: 'falla' }, 500) }
  }
}
