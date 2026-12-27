// La única puerta entre internet y los datos: revisa quién pide, corre la acción y responde.
import type { CodigoFallo } from '../compartido/tipos.ts'
import { enMemoria, type Almacen } from './almacen.ts'
import { crearGhl, FalloGhl, type Pide } from './ghl.ts'
import { Aviso, crearServicio, type Quien } from './servicio.ts'

export interface Variables {
  GHL_TOKEN?: string | undefined; GHL_LOCATION_ID?: string | undefined; SECRETO?: string | undefined; RELOJ_SECRETO?: string | undefined; ORIGENES?: string | undefined
  CORREO_REMITENTE?: string | undefined; REVISION_CORREO?: string | undefined; REVISION_CODIGO?: string | undefined
}
interface Extra { almacen?: Almacen; ahora?: () => Date; pide?: Pide; raiz?: string; duerme?: (ms: number) => Promise<void> }
const ESTADOS: Record<CodigoFallo, number> = { aviso: 422, dato: 422, llena: 409, pago: 402, entra: 401, espera: 429, red: 503, falla: 500 }
/** De dónde puede hablar la app: el iPhone, el Android y la página que se agregue. */
const DE_LA_APP = ['capacitor://localhost', 'https://localhost']

export function crearEntrada(v: Variables, x: Extra = {}) {
  if (!v.GHL_TOKEN || !v.GHL_LOCATION_ID) throw new Error('Faltan GHL_TOKEN y GHL_LOCATION_ID')
  if (!v.SECRETO || v.SECRETO.length < 32) throw new Error('SECRETO debe tener 32 caracteres o más')
  const ahora = x.ahora ?? (() => new Date()), almacen = x.almacen ?? enMemoria(ahora), origenes = new Set([...DE_LA_APP, ...(v.ORIGENES ?? '').split(',').map((o) => o.trim()).filter(Boolean)])
  const anota = (donde: string, e: unknown) => console.error(JSON.stringify({ donde, error: e instanceof Error ? e.message : String(e) }))
  const ghl = crearGhl({ token: v.GHL_TOKEN, lugar: v.GHL_LOCATION_ID, remitente: v.CORREO_REMITENTE, ...(x.pide ? { pide: x.pide } : {}), ...(x.raiz ? { raiz: x.raiz } : {}), ...(x.duerme ? { duerme: x.duerme } : {}) })
  const s = crearServicio({ ghl, almacen, ahora, anota, config: { sal: v.SECRETO, revision: v.REVISION_CORREO && /^\d{6}$/.test(v.REVISION_CODIGO ?? '') ? { correo: v.REVISION_CORREO, codigo: v.REVISION_CODIGO! } : undefined } })

  return async function atiende(r: Request): Promise<Response> {
    const origen = r.headers.get('origin'), u = new URL(r.url), ruta = u.pathname.split('/').filter(Boolean).at(-1) ?? ''
    const cors: Record<string, string> = origen && origenes.has(origen) ? { 'access-control-allow-origin': origen, vary: 'Origin', 'access-control-allow-headers': 'authorization, content-type, apikey', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' } : { vary: 'Origin' }
    const json = (cuerpo: unknown, status = 200) => new Response(JSON.stringify(cuerpo ?? null), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors } })
    if (r.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (origen && !origenes.has(origen)) return json({ mensaje: 'Origen no permitido.', codigo: 'dato' }, 403)
    try {
      if (ruta === 'salud' && r.method === 'GET') return json(await s.salud())
      if (ruta === 'reloj' && r.method === 'POST') {
        if (!v.RELOJ_SECRETO || (await s.huella(r.headers.get('authorization') ?? '')) !== (await s.huella('Bearer ' + v.RELOJ_SECRETO))) return json({ mensaje: 'Sin permiso.' }, 401)
        return json(await s.reloj())
      }
      const token = /^Bearer ([\w-]{40,60})$/.exec(r.headers.get('authorization') ?? '')?.[1], huella = token ? await s.huella(token) : null
      const q: Quien = { huella, contacto: huella ? await almacen.sesion.lee(huella) : null, ip: (r.headers.get('x-forwarded-for') ?? '').split(',')[0]!.trim() || 'sin-ip' }
      const datos = Object.fromEntries(u.searchParams)
      if (ruta === 'archivo') {
        if (!q.contacto) throw new Aviso('Entra otra vez.', 'entra')
        if (r.method === 'GET') { const a = await s.baja(q, datos); return new Response(a.cuerpo, { headers: { 'content-type': a.tipo, 'cache-control': 'private, max-age=600', 'x-content-type-options': 'nosniff', ...cors } }) }
        if (Number(r.headers.get('content-length') ?? 0) > 12_000_000) throw new Aviso('Ese archivo es demasiado grande.', 'dato')
        return json(await s.sube(q, datos, new Blob([await r.arrayBuffer()], { type: r.headers.get('content-type') ?? '' })))
      }
      const f = r.method === 'POST' && Object.hasOwn(s.acciones, ruta) ? (s.acciones as Record<string, (q: Quien, d: Record<string, unknown>) => Promise<unknown>>)[ruta]! : null
      if (!f) return json({ mensaje: 'Eso no existe. Actualiza la app.', codigo: 'dato' }, 404)
      if (!q.contacto && !['pideCodigo', 'entra', 'sal'].includes(ruta)) throw new Aviso('Entra otra vez.', 'entra')
      const crudo = await r.text()
      if (crudo.length > 60_000) throw new Aviso('Eso es demasiado grande.', 'dato')
      let d: unknown = {}
      try { d = crudo ? JSON.parse(crudo) : {} } catch { throw new Aviso('No se entendió la petición.', 'dato') }
      return json(await f(q, d && typeof d === 'object' && !Array.isArray(d) ? (d as Record<string, unknown>) : {}))
    } catch (e) {
      if (e instanceof Aviso) return json({ mensaje: e.message, codigo: e.codigo }, ESTADOS[e.codigo])
      anota(ruta, e)
      return e instanceof FalloGhl && (e.estado === 429 || e.estado === 0 || e.estado >= 500) ? json({ mensaje: 'Hay mucha gente conectada. Intenta en un momento.', codigo: 'red' }, 503) : json({ mensaje: 'Algo falló de nuestro lado. Intenta otra vez.', codigo: 'falla' }, 500)
    }
  }
}
