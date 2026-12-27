// La base real. Usa la conexión de Supabase; las fechas llegan como texto, igual que en memoria.
import postgres from 'postgres'
import type { Base, Donde, Filas, Tabla, Tx } from '../compartido/tipos.ts'

const JSONB = new Set(['datos'])
type S = postgres.TransactionSql | postgres.Sql
type Trozo = postgres.PendingQuery<postgres.Row[]>
// Nombres de tablas y columnas, y filas completas: la librería los escapa.
const n = (s: S, x: unknown) => (s as unknown as (x: unknown) => never)(x)

function condicion(s: S, k: string, c: unknown): Trozo {
  const x = c as never
  if (c === null) return s`${n(s, k)} is null`
  if (typeof c !== 'object') return s`${n(s, k)} = ${x}`
  const o = c as Record<string, unknown>
  if ('en' in o) return (o.en as unknown[]).length ? s`${n(s, k)} in ${n(s, o.en)}` : s`false`
  if ('no' in o) return s`${n(s, k)} is distinct from ${o.no as never}`
  if ('tiene' in o) return s`strpos(${n(s, k)}, ${String(o.tiene)}) > 0`
  const t: Trozo[] = []
  if (o.desde !== undefined) t.push(s`${n(s, k)} >= ${o.desde as never}`)
  if (o.despues !== undefined) t.push(s`${n(s, k)} > ${o.despues as never}`)
  if (o.hasta !== undefined) t.push(s`${n(s, k)} <= ${o.hasta as never}`)
  if (o.antes !== undefined) t.push(s`${n(s, k)} < ${o.antes as never}`)
  return y(s, t)
}
const y = (s: S, t: Trozo[]) => t.reduce((a, b) => s`${a} and ${b}`, s`true`)
const donde = <F>(s: S, d: Donde<F> = {}) => y(s, Object.entries(d).filter(([, v]) => v !== undefined).map(([k, v]) => condicion(s, k, v)))
const fila = (s: S, f: object) => n(s, Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined).map(([k, v]) => [k, JSONB.has(k) ? s.json(v as never) : v])))

function tx(s: postgres.TransactionSql): Tx {
  type R<K extends Tabla> = Promise<Filas[K][]>
  return {
    lista: (t, d, o = {}) => s`select * from ${n(s, t)} where ${donde(s, d)}
      ${o.orden ? (o.desc ? s`order by ${n(s, o.orden)} desc nulls last` : s`order by ${n(s, o.orden)} nulls last`) : s``}
      ${o.limite === undefined ? s`` : s`limit ${o.limite}`}` as unknown as R<typeof t>,
    una: async (t, d) => ((await s`select * from ${n(s, t)} where ${donde(s, d)} limit 1`)[0] ?? null) as never,
    crea: async (t, f) => (await s`insert into ${n(s, t)} ${fila(s, f)} returning *`)[0] as never,
    cambia: (t, d, f) => (Object.keys(f).length ? s`update ${n(s, t)} set ${fila(s, f)} where ${donde(s, d)} returning *` : s`select * from ${n(s, t)} where ${donde(s, d)}`) as unknown as R<typeof t>,
    borra: async (t, d) => (await s`delete from ${n(s, t)} where ${donde(s, d)}`).count,
    candado: async (c) => { await s`select pg_advisory_xact_lock(hashtextextended(${c}, 0))` },
  }
}

export function basePostgres(url: string, max = 3): Base & { sql: postgres.Sql; fin: () => Promise<void> } {
  // Lo que venga después del signo ? son señas para otras librerías, y aquí la conexión fallaría.
  const u = new URL(url), enCasa = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname) // fuera de casa, siempre cifrada
  u.search = ''
  const sql = postgres(u.href, {
    max, ssl: enCasa ? false : 'require', prepare: false, idle_timeout: 20, connect_timeout: 10,
    types: {
      fecha: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x },
      momento: { to: 1184, from: [1184], serialize: (x: string | Date) => new Date(x).toISOString(), parse: (x: string) => new Date(x).toISOString() },
    },
  })
  return { sql: sql as unknown as postgres.Sql, tx: (f) => sql.begin((s) => f(tx(s as unknown as postgres.TransactionSql))) as never, fin: () => sql.end() }
}
