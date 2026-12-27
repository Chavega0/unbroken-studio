// Compara cada llamada con la documentación oficial de Go High Level: rutas, datos obligatorios, tipos y valores permitidos.
// contrato.json sale de github.com/GoHighLevel/highlevel-api-docs (dominio público, CC0).
import { readFileSync } from 'node:fs'
import type { Pide } from '../servidor/ghl.ts'

type Esquema = { $ref?: string; type?: string; properties?: Record<string, Esquema>; required?: string[]; enum?: unknown[]; items?: Esquema; oneOf?: Esquema[]; anyOf?: Esquema[]; allOf?: Esquema[]; nullable?: boolean; maximum?: number }
type Ruta = { parametros: { name: string; in: string; required: boolean; schema: Esquema }[]; cuerpo: Esquema | null; respuestas: Record<string, Esquema | null>; permisos: string[] }
const { rutas, esquemas } = JSON.parse(readFileSync(new URL('./ghl-oficial/contrato.json', import.meta.url), 'utf8')) as { rutas: Record<string, Ruta>; esquemas: Record<string, Esquema> }
const lista = Object.entries(rutas).map(([k, r]) => { const [metodo, p] = k.split(' ') as [string, string]; return { k, metodo, forma: new RegExp('^' + p.replace(/\{[^}]+\}/g, '([^/]+)') + '$'), fijas: !p.includes('{'), r } }).sort((a, b) => Number(b.fijas) - Number(a.fijas))
/** Lo que la documentación no trae y se comprobó en la cuenta de verdad. */
const COMPROBADO = new Set(['PUT /calendars/{calendarId}: cuerpo.enableClientPortalBooking'])
export const permisosUsados = new Set<string>(), rutasUsadas = new Set<string>()

function revisa(v: unknown, e: Esquema | null | undefined, donde: string, estricto: boolean): string[] {
  if (!e) return []
  if (e.$ref) return esquemas[e.$ref] ? revisa(v, esquemas[e.$ref], donde, estricto) : []
  if (v === null) return e.nullable || !estricto ? [] : [`${donde} no puede ir vacío`]
  if (e.allOf) return e.allOf.flatMap((x) => revisa(v, x, donde, estricto))
  const varios = e.oneOf ?? e.anyOf
  if (varios) { const r = varios.map((x) => revisa(v, x, donde, estricto)); return r.some((x) => !x.length) ? [] : r.sort((a, b) => a.length - b.length)[0]! }
  if (e.enum && !e.enum.includes(v)) return [`${donde}: «${String(v)}» no está entre ${e.enum.join(', ')}`]
  if (e.type === 'array') return Array.isArray(v) ? v.flatMap((x, i) => revisa(x, e.items, `${donde}[${i}]`, estricto)) : [`${donde} debe ser una lista`]
  if (e.type === 'string' && typeof v !== 'string') return [`${donde} debe ser texto`]
  if (e.type === 'boolean' && typeof v !== 'boolean') return [`${donde} debe ser sí o no`]
  if (e.type === 'number' && typeof v !== 'number') return [`${donde} debe ser un número`]
  if (e.type === 'number' && e.maximum !== undefined && (v as number) > e.maximum) return [`${donde} pasa de ${e.maximum}`]
  if (e.type === 'object' || e.properties) {
    if (!e.properties) return [] // la documentación pone «object» en datos que llegan como texto
    if (typeof v !== 'object' || Array.isArray(v)) return [`${donde} debe ser un objeto`]
    const o = v as Record<string, unknown>
    return [...(e.required ?? []).filter((k) => o[k] === undefined).map((k) => `falta ${donde}.${k}`), ...Object.entries(o).flatMap(([k, x]) => (e.properties![k] ? revisa(x, e.properties![k], `${donde}.${k}`, estricto) : estricto ? [`${donde}.${k} no existe en Go High Level`] : []))]
  }
  return []
}
/** Envuelve la conexión: si algo no cumple, la prueba falla y dice qué. */
export function conContrato(pide: Pide, errores: string[]): Pide {
  return async (url, o) => {
    const u = new URL(url), metodo = o.method ?? 'GET', x = lista.find((y) => y.metodo === metodo && y.forma.test(u.pathname))
    if (u.pathname.startsWith('/documents/')) return pide(url, o)
    if (!x) { errores.push(`${metodo} ${u.pathname} no está en la documentación`); return pide(url, o) }
    rutasUsadas.add(x.k); for (const p of x.r.permisos) permisosUsados.add(p)
    const mal = (m: string) => errores.push(`${x.k}: ${m}`), h = new Headers(o.headers)
    for (const p of x.r.parametros) {
      const v = p.in === 'query' ? u.searchParams.get(p.name) : p.in === 'header' ? h.get(p.name) : ''
      if (p.required && v === null) mal(`falta ${p.name}`)
      if (v !== null && v !== '' && p.schema.enum && !p.schema.enum.includes(v)) mal(`${p.name} no puede ser ${v}`)
      if (v !== null && v !== '' && p.schema.type === 'number' && !Number.isFinite(Number(v))) mal(`${p.name} debe ser un número`)
    }
    for (const k of u.searchParams.keys()) if (!x.r.parametros.some((p) => p.in === 'query' && p.name === k)) mal(`${k} no existe en la dirección`)
    if (typeof o.body === 'string') { if (!x.r.cuerpo) mal('no lleva cuerpo'); for (const e of revisa(JSON.parse(o.body), x.r.cuerpo, 'cuerpo', true)) if (!COMPROBADO.has(`${x.k}: ${e.split(' ')[0]}`)) mal(e) }
    else if (x.r.cuerpo) mal('falta el cuerpo')
    const r = await pide(url, o)
    if (r.ok) { const e = x.r.respuestas[String(r.status)]; if (!(String(r.status) in x.r.respuestas)) mal(`respuesta ${r.status} que no está en la documentación`); if (e) for (const z of revisa(await r.clone().json(), e, 'respuesta', false)) mal(z) }
    return r
  }
}
