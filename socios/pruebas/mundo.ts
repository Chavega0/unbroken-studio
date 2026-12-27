// Un estudio de mentira para probar las reglas. Sirve igual sobre memoria y sobre Postgres.
import { baseMemoria } from '../compartido/memoria.ts'
import { idNuevo, type Cobrador, type Contexto, type Quien } from '../compartido/servicio.ts'
import { instante } from '../compartido/fechas.ts'
import type { Ajustes, Base, Equipo, Horario, Plan, Rol } from '../compartido/tipos.ts'
import { basePostgres } from '../servidor/postgres.ts'

export const DB = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'
export const AJUSTES: Ajustes = {
  id: true, dias_aviso: 5, dias_margen: 5, hits_por_clase: 12, lugares_prueba: 2, dias_reserva: 7, minutos_antes: 60, minutos_despues: 30,
  inscripcion: 1000, inscripcion_fundador: 699, lugares_fundador: 50, fundador_hasta: '2027-01-31', pausas_al_ano: 2,
}
const plan = (clave: string, nombre: string, precio: number, x: Partial<Plan> = {}): Plan =>
  ({ clave, nombre, detalle: nombre, precio, precio_fundador: null, meses: 1, kids: false, pareja: false, con_inscripcion: true, orden: 1, activo: true, ...x })
export const PLANES = [
  plan('elite', 'Élite', 18000, { meses: 12, con_inscripcion: false }), plan('comercial', 'Comercial', 1800, { precio_fundador: 1799, orden: 2 }),
  plan('dos', '2x1', 1300, { pareja: true, orden: 3 }), plan('kids', 'Kids', 1300, { kids: true, orden: 4 }), plan('integral', 'Integral', 4500, { orden: 5, activo: false }),
]
export interface Mundo {
  base: Base; hora: (fecha: string, hora: string) => void; como: (q: Quien | null) => Contexto; nuevo: (correo: string) => Promise<Quien>
  equipo: (nombre: string, rol: Rol) => Promise<Quien & { id: string }>; clase: (x: Partial<Horario> & { dia: number; hora: string }) => Promise<string>
  llamadas: string[]; cobrador: Cobrador & { abierta: { referencia: string; hasta: string } | null }; fin: () => Promise<void>; ahora: () => Date
}
export function cobradorFalso() {
  const llamadas: string[] = []
  const cobrador: Mundo['cobrador'] = {
    abierta: null,
    async inscribir(x) { llamadas.push(`inscribir ${x.plan.clave} ${x.precio}+${x.inscripcion} ${x.forma}`); return { url: 'https://pago/' + x.plan.clave + (x.grupo ? '?grupo=' + x.grupo : '') } },
    async pagar(x) { llamadas.push(`pagar ${x.monto} ${x.forma}`); return { url: 'https://pago/mensualidad' } },
    async facturaAbierta() { return cobrador.abierta ? { url: 'https://factura' } : null },
    async pagadaAparte(sub, forma) { llamadas.push(`aparte ${sub} ${forma}`); return cobrador.abierta },
    async tarjeta(x) { return { url: 'https://portal/' + x.cliente } },
    async mover(sub, fecha) { llamadas.push(`mover ${sub} ${fecha}`) },
    async cancelar(sub, si) { llamadas.push(`cancelar ${sub} ${si}`) },
    async terminar(sub) { llamadas.push(`terminar ${sub}`) },
  }
  return { cobrador, llamadas }
}
export async function mundo(tipo: 'memoria' | 'postgres'): Promise<Mundo> {
  let t = instante('2027-01-05', '10:00')
  const pg = tipo === 'postgres' ? basePostgres(DB, 20) : null
  const base: Base = pg ?? baseMemoria({ ajustes: [AJUSTES], planes: PLANES })
  if (pg) {
    await pg.sql`truncate personas, membresias, pausas, pagos, horario, clases, reservas, visitas, entregas, envios, stripe_eventos, equipo cascade`
    await pg.sql`delete from auth.users where email like '%@prueba.local'`
  }
  const { cobrador, llamadas } = cobradorFalso(), ahora = () => t
  const nuevo = async (correo: string): Promise<Quien> => {
    const user_id = idNuevo()
    if (pg) await pg.sql`insert into auth.users (id, email, aud, role) values (${user_id}, ${correo}, 'authenticated', 'authenticated')`
    return { user_id, correo }
  }
  return {
    base, cobrador, llamadas, ahora, nuevo, como: (quien) => ({ base, cobrador, ahora, quien }), hora: (f, h) => { t = instante(f, h) },
    async equipo(nombre, rol) {
      const correo = nombre.toLowerCase() + '@prueba.local', q = await nuevo(correo)
      const e: Equipo = { id: idNuevo(), correo, nombre, rol, activo: true, user_id: q.user_id, creado: t.toISOString() }
      await base.tx((x) => x.crea('equipo', e))
      return { ...q, id: e.id }
    },
    async clase(x) {
      const h: Horario = { id: idNuevo(), nombre: 'UBKN 12', tipo: 'adultos', minutos: 60, cupo: 16, coach_id: null, activo: true, ...x }
      await base.tx((y) => y.crea('horario', h))
      return h.id
    },
    fin: async () => { await pg?.fin() },
  }
}
