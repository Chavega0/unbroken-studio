// El estudio de ejemplo: los mismos datos y las mismas reglas de la app real, pero en la memoria del navegador.
import { fechaDe, horaDe, instante, masDias, masMeses } from '../compartido/fechas.ts'
import { baseMemoria } from '../compartido/memoria.ts'
import { MENSAJES, type Destino, type Evento } from '../compartido/mensajes.ts'
import { textoPase } from '../compartido/pase.ts'
import { primerNombre } from '../compartido/reglas.ts'
import {
  acciones, activar, Aviso, conStripe, idNuevo, pagoFallido, pagoPendiente, pagoRecibido, tareas, type Cobrador, type Contexto, type PedidoInscripcion, type Quien,
} from '../compartido/servicio.ts'
import type { Persona, Plan } from '../compartido/tipos.ts'
import { contenido } from '../servidor/ghl.ts'
import { Fallo, LEE, type Accion, type Cliente, type Dato } from '../src/cliente.ts'
import { HORA, HOY, semilla, type Ejemplo } from './semilla.ts'

export type Pedido = ({ tipo: 'alta' } & PedidoInscripcion) | { tipo: 'mes'; pagador: Persona; persona: Persona; plan: Plan; monto: number; forma: 'tarjeta' | 'oxxo' } | { tipo: 'tarjeta' }
export interface AvisoVisto { id: string; cuando: string; evento: string; nombre: string; a: Destino; quien: string; texto: string }
/** Lo que se conserva si la página se actualiza mientras alguien la usa. */
export interface Guardado { s: ReturnType<typeof semilla>; reloj: number; malas: string[] }
const PAGO = 'https://checkout.stripe.com/ejemplo/'

export function estudio(g?: Guardado) {
  const s = g?.s ?? semilla(), base = baseMemoria(s.tablas), inicio = g?.reloj ?? instante(HOY, HORA).getTime()
  let t0 = Date.now(), reloj = inicio, fijo: number | null = null, n = 0
  const ahora = () => new Date(fijo ?? reloj + (Date.now() - t0)), hoy = () => fechaDe(ahora())
  const oyentes = new Set<() => void>(), cambio = () => { for (const f of [...oyentes]) f() }
  const pedidos = new Map<string, Pedido>(), link = (p: Pedido) => { const id = String(++n); pedidos.set(id, p); return { url: PAGO + id } }
  const malas = new Set(g?.malas ?? [s.ejemplos.luis.id]) // su tarjeta no pasa

  const cobrador: Cobrador = {
    async inscribir(x) { return link({ tipo: 'alta', ...x }) }, async pagar(x) { return link({ tipo: 'mes', ...x }) }, async tarjeta() { return link({ tipo: 'tarjeta' }) }, async facturaAbierta() { return null },
    async pagadaAparte(sub) { const m = base.tablas.membresias.find((x) => x.stripe_subscription_id === sub); return m && m.pagado_hasta <= hoy() ? { referencia: 'ej_' + idNuevo(), hasta: masMeses(m.pagado_hasta, 1, m.dia) } : null },
    async mover() {}, async cancelar() {}, async terminar() {},
  }
  const contexto = (quien: Quien | null): Contexto => ({ base, cobrador, ahora, quien }), deStripe = (f: Parameters<typeof conStripe>[2]) => conStripe(contexto(null), { id: 'ej_' + idNuevo(), tipo: 'ejemplo' }, f)

  /** Lo que haría Stripe cada día: cobrar las mensualidades automáticas. */
  async function cobros() {
    for (const m of [...base.tablas.membresias]) {
      if (!m.stripe_subscription_id || m.cancelada || m.cobro_fallido || m.pagado_hasta > hoy()) continue
      await deStripe((o) => malas.has(m.persona_id) ? pagoFallido(o, m, 'ej' + m.pagado_hasta) : pagoRecibido(o, m, { monto: m.precio, forma: 'tarjeta', hasta: masMeses(m.pagado_hasta, 1, m.dia), referencia: 'ej_' + idNuevo(), recibo: 'https://ejemplo.mx/recibo' }))
    }
  }
  /** Pasa el tiempo hora por hora, para que salgan los avisos que tocan. */
  async function pasaEl(desde: number, hasta: number) {
    for (let t = Math.floor(desde / 3600e3) * 3600e3 + 3600e3 + 5 * 60e3; t < hasta; t += 3600e3) { fijo = t; const h = horaDe(new Date(t)); if (h === '09:05') await cobros(); if (h === '09:05' || h === '13:05' || h === '21:05') await tareas(contexto(null)) }
    fijo = null
  }
  // Los avisos de los últimos días, como si el estudio ya llevara tiempo trabajando
  const listo = g ? Promise.resolve() : (async () => { await pasaEl(instante(masDias(HOY, -1), '08:00').getTime(), inicio); reloj = inicio; t0 = Date.now(); cambio() })()

  function cliente(quien0: Quien | null, abre: (url: string) => void, pases?: Cliente['pases']): Cliente & { quien: () => Quien | null } {
    let quien = quien0, codigo = ''
    return {
      demo: true, quien: () => quien,
      async llamar<K extends Accion>(accion: K, datos: Record<string, unknown> = {}) {
        await listo
        try {
          const r = await (acciones[accion] as (c: Contexto, d: Record<string, unknown>) => Promise<unknown>)(contexto(quien), datos)
          if (!LEE.has(accion)) cambio()
          return r as Dato<K>
        } catch (e) { if (e instanceof Aviso) throw new Fallo(e.message, e.codigo); throw e }
      },
      previo: () => undefined, ahora: () => ahora().getTime(), sesion: async () => quien !== null,
      async pideCodigo() { codigo = String(Math.floor(100000 + Math.random() * 900000)); return codigo },
      async entra(correo, x) {
        if (x !== codigo) throw new Fallo('Ese código no sirve. Revisa que sea el último que te llegó o pide otro.', 'codigo')
        const ya = base.tablas.personas.find((p) => p.correo === correo && !p.tutor_id) ?? base.tablas.equipo.find((p) => p.correo === correo)
        quien = { user_id: ya?.user_id ?? idNuevo(), correo }
      },
      async sal() { quien = null }, abre, suscribe(f) { oyentes.add(f); return () => { oyentes.delete(f) } },
      red: { hay: () => true, suscribe: () => () => {} }, fuente: () => 'Instagram / clase de prueba', ...(pases ? { pases } : {}),
      sitio: 'https://socios.ejemplo.mx', whatsapp: '+525500000000', tienda: null, privacidad: null,
    }
  }
  return {
    listo, ahora, cliente, guarda: (): Guardado => ({ s: { ...s, tablas: base.tablas }, reloj: ahora().getTime(), malas: [...malas] }), suscribe(f: () => void) { oyentes.add(f); return () => { oyentes.delete(f) } },
    ejemplo: (k: Ejemplo): Quien => ({ user_id: s.ejemplos[k].user_id!, correo: s.ejemplos[k].correo! }), equipo: (k: keyof typeof s.equipo): Quien => ({ user_id: s.equipo[k].user_id!, correo: s.equipo[k].correo }),
    /** Los pases de la persona que tiene el celular, para leerlos sin cámara. */
    pasesDe(q: Quien | null) {
      const yo = q && base.tablas.personas.find((p) => p.user_id === q.user_id)
      if (!yo) return []
      return [yo, ...base.tablas.personas.filter((p) => p.tutor_id === yo.id)].map((p) => ({ nombre: primerNombre(p.nombre), texto: textoPase(p, ahora().getTime()) }))
    },
    async avanza(horas: number) { await listo; const de = ahora().getTime(), a = de + horas * 3600e3; await pasaEl(de, a); reloj = a; t0 = Date.now(); cambio() },
    pedido: (url: string) => (url.startsWith(PAGO) ? pedidos.get(url.slice(PAGO.length)) ?? null : null),
    /** Lo que pasa cuando Stripe confirma: aquí corre la misma regla que en la app real. */
    async paga(x: Pedido) {
      if (x.tipo === 'tarjeta') return
      const referencia = 'ej_' + idNuevo(), recibo = 'https://ejemplo.mx/recibo'
      await deStripe(async (o) => {
        if (x.tipo === 'alta') await activar(o, { persona: x.persona.id, plan: x.plan.clave, precio: x.precio, inscripcion: x.inscripcion, fundador: x.fundador, forma: x.forma, grupo: x.grupo, sub: x.forma === 'tarjeta' && x.plan.meses === 1 ? 'sub_ej_' + referencia : null, cliente: 'cus_ej_' + x.pagador.id, hasta: null, referencia, recibo })
        else { const m = (await o.t.una('membresias', { persona_id: x.persona.id }))!; malas.delete(x.persona.id); await pagoRecibido(o, m, { monto: x.monto, forma: x.forma, hasta: m.stripe_subscription_id ? masMeses(m.pagado_hasta, 1, m.dia) : null, referencia, recibo }) }
        for (const p of await o.t.lista('pagos', { persona_id: x.persona.id, estado: 'pendiente' })) await o.t.borra('pagos', { id: p.id })
      })
      cambio()
    },
    async ficha(x: Pedido) {
      if (x.tipo === 'tarjeta') return
      await deStripe((o) => pagoPendiente(o, x.persona.id, { concepto: x.tipo === 'alta' ? 'Inscripción en OXXO' : 'Mensualidad en OXXO', monto: x.tipo === 'alta' ? x.precio + x.inscripcion : x.monto, referencia: 'ej_' + idNuevo(), recibo: null }))
      cambio()
    },
    async avisos(tope: number): Promise<{ total: number; lista: AvisoVisto[] }> {
      const es = [...base.tablas.envios].sort((a, b) => (a.creado < b.creado ? 1 : a.creado > b.creado ? -1 : 0))
      const lista = await Promise.all(es.slice(0, tope).map(async (e) => {
        const x = await contenido(base, e, fechaDe(e.creado)), m = MENSAJES[e.evento as Evento]
        return { id: e.id, cuando: e.creado, evento: e.evento, nombre: m.nombre, a: m.a, quien: m.a === 'persona' ? primerNombre(x.contacto.nombre) : x.valores.Para!, texto: m.texto(x.valores, primerNombre(x.contacto.nombre)) }
      }))
      return { total: es.length, lista }
    },
  }
}
export type Estudio = ReturnType<typeof estudio>
