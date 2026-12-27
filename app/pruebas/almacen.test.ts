// La memoria del servidor se porta igual en el celular y en Postgres. Para probar Postgres: PRUEBA_BASE=postgres://… npm run prueba
import { readFileSync } from 'node:fs'
import postgres from 'postgres'
import { afterAll, describe, expect, it } from 'vitest'
import { enMemoria, type Almacen } from '../servidor/almacen.ts'
import { enPostgres } from '../servidor/postgres.ts'

const base = process.env.PRUEBA_BASE, cierra: (() => Promise<void>)[] = []
afterAll(async () => { for (const f of cierra) await f() })
let t = Date.parse('2027-02-08T15:00:00Z')
const ahora = () => new Date(t)
const casos: [string, () => Promise<Almacen>][] = [['en memoria', async () => enMemoria(ahora)]]
if (base) casos.push(['en Postgres', async () => {
  const sql = postgres(base, { onnotice: () => {} })
  await sql.unsafe('drop schema if exists app cascade; ' + readFileSync(new URL('../supabase/migrations/20261227000000_app.sql', import.meta.url), 'utf8'))
  await sql.end()
  const a = enPostgres(base, ahora); cierra.push(a.fin)
  return a
}])
describe.each(casos)('la memoria del servidor, %s', (_, crea) => {
  it('guarda, cuenta, aparta y olvida', async () => {
    t = Date.parse('2027-02-08T15:00:00Z')
    const a = await crea()
    expect(await a.lee('x')).toBeNull()
    await a.pon('x', { v: [1, 'dos', null] }, 60); expect(await a.lee('x')).toEqual({ v: [1, 'dos', null] })
    await a.pon('x', 'otro', 60); expect(await a.lee('x')).toBe('otro')
    expect([await a.suma('n', 60), await a.suma('n', 60), await a.suma('n', 60)]).toEqual([1, 2, 3])
    expect((await Promise.all(Array.from({ length: 8 }, () => a.candado('c', 60)))).filter(Boolean)).toHaveLength(1)
    await a.borra('c'); expect(await a.candado('c', 60)).toBe(true)
    t += 61e3
    expect([await a.lee('x'), await a.suma('n', 60), await a.candado('c', 60)]).toEqual([null, 1, true])
    await a.sesion.crea('h1', 'ana'); await a.sesion.crea('h2', 'ana'); await a.sesion.crea('h3', 'beto')
    expect([await a.sesion.lee('h1'), await a.sesion.lee('nada')]).toEqual(['ana', null])
    await a.sesion.mueve('beto', 'carla'); expect(await a.sesion.lee('h3')).toBe('carla')
    await a.sesion.borra('h1'); expect([await a.sesion.lee('h1'), await a.sesion.lee('h2')]).toEqual([null, 'ana'])
    await a.sesion.borraTodas('ana'); expect(await a.sesion.lee('h2')).toBeNull()
    t += 100 * 86400e3; expect(await a.sesion.lee('h3')).toBe('carla')
    t += 100 * 86400e3; expect(await a.sesion.lee('h3')).toBe('carla')
    t += 181 * 86400e3; expect(await a.sesion.lee('h3')).toBeNull()
    const inicia = new Date(t + 3600e3).toISOString()
    for (const contacto of ['ana', 'beto', 'ana']) await a.espera.pon({ contacto, clase: 'k1', inicia })
    await a.espera.pon({ contacto: 'ana', clase: 'k2', inicia })
    expect(await a.espera.enClase('k1')).toEqual([{ contacto: 'ana', clase: 'k1', inicia }, { contacto: 'beto', clase: 'k1', inicia }])
    expect((await a.espera.clases()).sort()).toEqual(['k1', 'k2'])
    await a.espera.quita('ana', 'k1'); expect((await a.espera.de('ana')).map((x) => x.clase)).toEqual(['k2'])
    t += 3601e3; expect([await a.espera.de('beto'), await a.espera.clases()]).toEqual([[], []])
    await a.limpia(); expect(await a.espera.enClase('k1')).toEqual([])
  })
})
