// Base en memoria: la usan la demostración y las pruebas. Se comporta como Postgres: todo o nada, y sin repetidos.
import type { Base, Cond, Donde, Filas, Tabla, Tx } from './tipos.ts'

const LLAVES: { [K in Tabla]?: ((f: Filas[K]) => string | null | undefined)[] } = {
  equipo: [(f) => f.correo, (f) => f.user_id],
  personas: [
    (f) => f.user_id, (f) => (f.tutor_id ? null : f.correo), (f) => (f.tutor_id ? null : f.whatsapp), (f) => f.codigo,
    (f) => (f.tutor_id ? f.tutor_id + f.nombre.toLowerCase() : null), (f) => f.stripe_customer_id,
  ],
  membresias: [(f) => f.persona_id, (f) => f.stripe_subscription_id],
  pagos: [(f) => f.referencia],
  clases: [(f) => (f.horario_id ? f.horario_id + f.inicia : null)],
  reservas: [(f) => (f.estado === 'cancelada' ? null : f.clase_id + f.persona_id)],
  visitas: [(f) => f.persona_id + f.clase_id],
  entregas: [(f) => f.persona_id + f.cosa],
  envios: [(f) => f.clave],
}
export class Repetido extends Error { code = '23505' }

function cumple(v: unknown, c: Cond<unknown> | undefined): boolean {
  if (c === undefined) return true
  if (c === null || typeof c !== 'object') return v === c
  if ('en' in c) return (c.en as unknown[]).includes(v)
  if ('no' in c) return v !== c.no
  if ('tiene' in c) return String(v ?? '').includes(c.tiene as string)
  if (v === null || v === undefined) return false
  const x = v as string, r = c as { desde?: string; despues?: string; hasta?: string; antes?: string }
  return (r.desde === undefined || x >= r.desde) && (r.despues === undefined || x > r.despues)
    && (r.hasta === undefined || x <= r.hasta) && (r.antes === undefined || x < r.antes)
}

export function baseMemoria(inicial: Partial<{ [K in Tabla]: Filas[K][] }> = {}): Base & { tablas: { [K in Tabla]: Filas[K][] } } {
  const tablas = {
    ajustes: [], planes: [], equipo: [], personas: [], membresias: [], pausas: [], pagos: [], horario: [], clases: [], reservas: [],
    visitas: [], entregas: [], envios: [], stripe_eventos: [], ...structuredClone(inicial),
  } as { [K in Tabla]: Filas[K][] }
  const en = <K extends Tabla>(t: K) => tablas[t] as Filas[K][]
  const pon = <K extends Tabla>(t: K, f: Filas[K][]) => { (tablas as Record<Tabla, unknown>)[t] = f }
  const filtra = <K extends Tabla>(t: K, d: Donde<Filas[K]> = {}) =>
    en(t).filter((f) => Object.keys(d).every((k) => cumple(f[k as keyof Filas[K]], d[k as keyof Filas[K]] as Cond<unknown>)))
  const revisa = <K extends Tabla>(t: K, filas: Filas[K][], nuevas: Filas[K][]) => {
    for (const llave of (LLAVES[t] ?? []) as ((f: Filas[K]) => string | null | undefined)[])
      for (const n of nuevas) {
        const v = llave(n)
        if (v && filas.some((f) => f !== n && llave(f) === v)) throw new Repetido(`repetido en ${t}`)
      }
  }
  const tx: Tx = {
    async lista(t, d, o = {}) {
      const r = filtra(t, d).map((f) => ({ ...f }))
      if (o.orden) {
        const k = o.orden, s = o.desc ? -1 : 1
        r.sort((a, b) => { const x = a[k] as string | null, y = b[k] as string | null; return x === y ? 0 : x === null ? 1 : y === null ? -1 : x < y ? -s : s })
      }
      return o.limite === undefined ? r : r.slice(0, o.limite)
    },
    async una(t, d) { const f = filtra(t, d)[0]; return f ? { ...f } : null },
    async crea(t, fila) {
      const n = structuredClone(fila), todas = [...en(t), n]
      revisa(t, todas, [n]); pon(t, todas)
      return { ...n }
    },
    async cambia(t, d, cambios) {
      const viejas = new Set(filtra(t, d)), nuevas: Filas[typeof t][] = []
      const todas = en(t).map((f) => { if (!viejas.has(f)) return f; const n = { ...f, ...structuredClone(cambios) }; nuevas.push(n); return n })
      revisa(t, todas, nuevas); pon(t, todas)
      return nuevas.map((f) => ({ ...f }))
    },
    async borra(t, d) {
      const fuera = new Set(filtra(t, d))
      pon(t, en(t).filter((f) => !fuera.has(f)))
      return fuera.size
    },
    async candado() {},
  }
  let fila: Promise<unknown> = Promise.resolve()
  return {
    tablas,
    tx(f) {
      const turno = fila.then(async () => {
        const antes = { ...tablas }
        try { return await f(tx) } catch (e) { Object.assign(tablas, antes); throw e }
      })
      fila = turno.catch(() => {})
      return turno
    },
  }
}
