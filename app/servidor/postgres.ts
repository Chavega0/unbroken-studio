// La memoria real del servidor: la base de datos de Supabase. No guarda nombres, teléfonos ni cartas.
import postgres from 'postgres'
import { MESES_SESION, type Almacen, type EnEspera } from './almacen.ts'

export function enPostgres(url: string, ahora: () => Date = () => new Date()): Almacen & { fin(): Promise<void> } {
  const u = new URL(url), enCasa = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname) // fuera de casa, siempre cifrada
  u.search = ''
  const sql = postgres(u.href, { max: 2, ssl: enCasa ? false : 'require', prepare: false, idle_timeout: 20, connect_timeout: 10 })
  const vence = (s: number) => new Date(ahora().getTime() + s * 1000), hoy = () => ahora()
  const fila = (x: postgres.Row): EnEspera => ({ contacto: x.contacto, clase: x.clase, inicia: new Date(x.inicia).toISOString() })
  return {
    async lee<T>(k: string) { const [x] = await sql`select valor from app.datos where llave = ${k} and vence > ${hoy()}`; return x ? (x.valor as T) : null },
    async pon(k, v, s) { await sql`insert into app.datos (llave, valor, vence) values (${k}, ${sql.json(v as never)}, ${vence(s)}) on conflict (llave) do update set valor = excluded.valor, vence = excluded.vence` },
    async borra(k) { await sql`delete from app.datos where llave = ${k}` },
    async suma(k, s) {
      const [x] = await sql`insert into app.datos (llave, valor, vence) values (${k}, '1'::jsonb, ${vence(s)})
        on conflict (llave) do update set valor = case when app.datos.vence > ${hoy()} then to_jsonb((app.datos.valor)::int + 1) else '1'::jsonb end,
        vence = case when app.datos.vence > ${hoy()} then app.datos.vence else excluded.vence end returning valor`
      return Number(x!.valor)
    },
    async candado(k, s) {
      const r = await sql`insert into app.datos (llave, valor, vence) values (${k}, '1'::jsonb, ${vence(s)}) on conflict (llave) do update set vence = excluded.vence where app.datos.vence <= ${hoy()} returning llave`
      return r.length === 1
    },
    sesion: {
      async crea(h, contacto) { await sql`insert into app.sesiones (huella, contacto, usada) values (${h}, ${contacto}, ${hoy()})` },
      async lee(h) {
        const [x] = await sql`select contacto, usada from app.sesiones where huella = ${h} and usada > ${new Date(hoy().getTime() - MESES_SESION)}`
        if (x && hoy().getTime() - new Date(x.usada).getTime() > 86400e3) await sql`update app.sesiones set usada = ${hoy()} where huella = ${h}`
        return x ? (x.contacto as string) : null
      },
      async borra(h) { await sql`delete from app.sesiones where huella = ${h}` },
      async borraTodas(c) { await sql`delete from app.sesiones where contacto = ${c}` },
      async mueve(de, a) { await sql`update app.sesiones set contacto = ${a} where contacto = ${de}` },
    },
    espera: {
      async pon(x) { await sql`insert into app.espera (contacto, clase, inicia) values (${x.contacto}, ${x.clase}, ${x.inicia}) on conflict do nothing` },
      async quita(c, clase) { await (clase ? sql`delete from app.espera where contacto = ${c} and clase = ${clase}` : sql`delete from app.espera where contacto = ${c}`) },
      async de(c) { return (await sql`select * from app.espera where contacto = ${c} and inicia > ${hoy()} order by inicia`).map(fila) },
      async enClase(clase) { return (await sql`select * from app.espera where clase = ${clase} order by id`).map(fila) },
      async clases() { return (await sql`select distinct clase from app.espera where inicia > ${hoy()}`).map((x) => x.clase as string) },
    },
    async limpia() {
      await sql`delete from app.datos where vence <= ${hoy()}`
      await sql`delete from app.espera where inicia <= ${hoy()}`
      await sql`delete from app.sesiones where usada <= ${new Date(hoy().getTime() - MESES_SESION)}`
    },
    fin: () => sql.end(),
  }
}
