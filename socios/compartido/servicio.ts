// Todo lo que el área de socios sabe hacer. La app, la demostración y las pruebas usan este mismo archivo.
import { diasEntre, diaDelMes, diaSemana, fechaDe, horaDe, instante, masDias, masMeses, textoDia, textoFecha, textoHora, textoLargo } from './fechas.ts'
import { alAzar, partesPase, revisaPase, secretoNuevo } from './pase.ts'
import {
  avance, COSAS, estatusDe, lugares, METAS, metasCruzadas, precioDe, primerNombre, sinAcentos, TALLAS, telefono, type Clave, type Estatus,
} from './reglas.ts'
import type { Ajustes, Base, Clase, Cosa, Entrega, Equipo, Forma, Membresia, Persona, Plan, Reserva, Rol, TipoClase, Tx } from './tipos.ts'

/** Un mensaje que la persona puede leer tal cual. */
export class Aviso extends Error {
  codigo: string
  constructor(mensaje: string, codigo = 'aviso') { super(mensaje); this.codigo = codigo }
}
export interface Quien { user_id: string; correo: string }
export interface PedidoInscripcion {
  pagador: Persona; persona: Persona; plan: Plan; precio: number; inscripcion: number; fundador: boolean; grupo: string | null; forma: 'tarjeta' | 'oxxo'
}
/** Quien cobra: Stripe en la app real, una hoja de ejemplo en la demostración. */
export interface Cobrador {
  inscribir(x: PedidoInscripcion): Promise<{ url: string }>
  pagar(x: { pagador: Persona; persona: Persona; plan: Plan; monto: number; forma: 'tarjeta' | 'oxxo' }): Promise<{ url: string }>
  facturaAbierta(sub: string): Promise<{ url: string } | null>
  pagadaAparte(sub: string, forma: Forma): Promise<{ referencia: string; hasta: string } | null>
  tarjeta(x: { cliente: string }): Promise<{ url: string }>
  mover(sub: string, fecha: string): Promise<void>
  cancelar(sub: string, si: boolean): Promise<void>
  terminar(sub: string): Promise<void>
}
export interface Contexto { base: Base; cobrador: Cobrador; ahora: () => Date; quien: Quien | null; luego?: () => void }
interface Op { t: Tx; c: Contexto; a: Ajustes; ahora: Date; hoy: string }

const con = <T>(c: Contexto, f: (o: Op) => Promise<T>) =>
  c.base.tx(async (t) => {
    const a = (await t.lista('ajustes'))[0]
    if (!a) throw new Error('Falta la fila de ajustes')
    const ahora = c.ahora()
    return f({ t, c, a, ahora, hoy: fechaDe(ahora) })
  })

// ---------- Datos que llegan ----------
export function idNuevo() {
  const b = crypto.getRandomValues(new Uint8Array(16))
  b[6] = (b[6]! & 15) | 64; b[8] = (b[8]! & 63) | 128
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}
function id(x: unknown): string {
  if (typeof x !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x)) throw new Aviso('Falta un dato. Recarga la página.', 'dato')
  return x.toLowerCase()
}
function texto(x: unknown, falta: string, min: number, max: number): string {
  const s = typeof x === 'string' ? x.replace(/\s+/g, ' ').trim() : ''
  if (s.length < min) throw new Aviso(falta, 'dato')
  return s.slice(0, max)
}
const opcional = (x: unknown, max: number) => (typeof x === 'string' && x.trim() ? x.replace(/\s+/g, ' ').trim().slice(0, max) : null)
function correoDe(x: unknown): string {
  const s = String(x ?? '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || s.length > 120) throw new Aviso('Revisa el correo.', 'dato')
  return s
}
function whatsappDe(x: unknown): string {
  const t = telefono(String(x ?? ''))
  if (!t) throw new Aviso('Escribe tu WhatsApp a 10 dígitos. Si es de otro país, empieza con + y la lada.', 'dato')
  return t
}
function formaDe<F extends Forma>(x: unknown, permitidas: readonly F[]): F {
  if (!permitidas.includes(x as F)) throw new Aviso('Elige cómo se paga.', 'dato')
  return x as F
}
export const minuscula = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
const busca = (p: { nombre: string; correo: string | null; whatsapp: string | null }) => sinAcentos([p.nombre, p.correo, p.whatsapp].filter(Boolean).join(' '))

// ---------- Permisos ----------
const NIVEL: Record<Rol, number> = { coach: 1, recepcion: 2, direccion: 3 }
const NO = () => new Aviso('Tu cuenta no tiene permiso para eso.', 'permiso')
async function miEquipo(o: Op): Promise<Equipo | null> {
  return o.c.quien ? o.t.una('equipo', { user_id: o.c.quien.user_id, activo: true }) : null
}
async function equipo(o: Op, minimo: Rol): Promise<Equipo> {
  if (!o.c.quien) throw new Aviso('Entra con tu cuenta.', 'entra')
  const e = await miEquipo(o)
  if (!e || NIVEL[e.rol] < NIVEL[minimo]) throw NO()
  return e
}
/** Cada quien ve lo suyo y lo de sus hijos. El equipo ve lo de todos, según su puesto. */
async function laPersona(o: Op, x: unknown, minimo: Rol | null): Promise<{ p: Persona; por: Equipo | null }> {
  if (!o.c.quien) throw new Aviso('Entra con tu cuenta.', 'entra')
  const p = await o.t.una('personas', { id: id(x) }), yo = o.c.quien.user_id
  if (p?.user_id === yo) return { p, por: null }
  if (p?.tutor_id && (await o.t.una('personas', { id: p.tutor_id }))?.user_id === yo) return { p, por: null }
  if (!p || !minimo) throw NO()
  return { p, por: await equipo(o, minimo) }
}
const pagadorDe = async (o: Op, p: Persona) => (p.tutor_id ? (await o.t.una('personas', { id: p.tutor_id })) ?? p : p)

// ---------- Avisos para Go High Level ----------
async function avisa(o: Op, evento: string, p: Persona, datos: Record<string, unknown> = {}, clave: string | null = null) {
  if (clave && (await o.t.una('envios', { clave }))) return
  await o.t.crea('envios', { id: idNuevo(), clave, evento, persona_id: p.id, datos, creado: o.ahora.toISOString(), tomado: null, enviado: null, intentos: 0, error: null })
  o.c.luego?.()
}

// ---------- Estatus ----------
async function estado(o: Op, p: Persona) {
  const m = await o.t.una('membresias', { persona_id: p.id })
  return { m, e: estatusDe(m, o.hoy, o.a) }
}
type Prueba = { estado: 'disponible' | 'apartada' | 'tomada' | 'no_llego'; clase: Clase | null; reserva: Reserva | null }
/** Una sola clase de prueba por persona. Cancelar a tiempo la regresa; no llegar la gasta. */
async function pruebaDe(o: Op, p: Persona): Promise<Prueba> {
  const rs = await o.t.lista('reservas', { persona_id: p.id, prueba: true, estado: 'apartada' }, { orden: 'creada' })
  const reserva = rs.at(-1) ?? null
  const clase = reserva ? await o.t.una('clases', { id: reserva.clase_id }) : null
  if (p.visitas > 0) return { estado: 'tomada', clase, reserva }
  if (clase && Date.parse(clase.inicia) + o.a.minutos_despues * 60e3 >= o.ahora.getTime()) return { estado: 'apartada', clase, reserva }
  return { estado: rs.length < p.pruebas ? 'disponible' : 'no_llego', clase, reserva }
}

// ---------- Clases ----------
export interface ClaseVista {
  id: string; nombre: string; tipo: TipoClase; inicia: string; fecha: string; hora: string; minutos: number; cupo: number | null; coach: string | null
  cancelada: boolean; motivo: string | null; libres: number | null; apartadas: number; en_espera: number
  mia: 'apartada' | 'espera' | null; reserva_id: string | null; turno: number | null
}
const TIPOS = (p: Persona | null, prueba: boolean): TipoClase[] => (p?.tutor_id ? ['kids'] : prueba ? ['adultos'] : ['adultos', 'evento'])
const cuando = (k: { inicia: string }) => `${textoLargo(fechaDe(k.inicia))}, ${textoHora(horaDe(k.inicia))}`

/** Crea las clases de los próximos días a partir del horario de la semana. */
async function prepara(o: Op) {
  const faltan = async () => {
    const hs = await o.t.lista('horario', { activo: true })
    const hay = new Set((await o.t.lista('clases', { inicia: { desde: instante(o.hoy, '00:00').toISOString() } })).map((k) => k.horario_id + k.inicia))
    const r: Clase[] = []
    for (let d = 0; d <= o.a.dias_reserva; d++) {
      const f = masDias(o.hoy, d), n = diaSemana(f)
      for (const h of hs) {
        if (h.dia !== n) continue
        const inicia = instante(f, h.hora).toISOString()
        if (!hay.has(h.id + inicia))
          r.push({ id: idNuevo(), horario_id: h.id, nombre: h.nombre, tipo: h.tipo, inicia, minutos: h.minutos, cupo: h.cupo, coach_id: h.coach_id, cancelada: false, motivo: null })
      }
    }
    return r
  }
  if (!(await faltan()).length) return
  await o.t.candado('horario')
  for (const k of await faltan()) await o.t.crea('clases', k)
}

async function ocupacion(o: Op, ids: string[]) {
  const r = new Map(ids.map((x) => [x, { socios: 0, pruebas: 0, espera: [] as Reserva[], vivas: [] as Reserva[] }]))
  if (!ids.length) return r
  for (const x of await o.t.lista('reservas', { clase_id: { en: ids }, estado: { en: ['apartada', 'espera'] } }, { orden: 'creada' })) {
    const k = r.get(x.clase_id)!
    k.vivas.push(x)
    if (x.estado === 'espera') k.espera.push(x)
    else if (x.prueba) k.pruebas++
    else k.socios++
  }
  return r
}
async function vistas(o: Op, ks: Clase[], p: Persona | null, prueba: boolean): Promise<ClaseVista[]> {
  const oc = await ocupacion(o, ks.map((k) => k.id))
  const coaches = new Map((await o.t.lista('equipo')).map((e) => [e.id, e.nombre]))
  return ks.map((k) => {
    const x = oc.get(k.id)!, l = lugares(k.cupo, x.socios, x.pruebas, o.a.lugares_prueba)
    const mia = p ? x.vivas.find((r) => r.persona_id === p.id) ?? null : null
    return {
      id: k.id, nombre: k.nombre, tipo: k.tipo, inicia: k.inicia, fecha: fechaDe(k.inicia), hora: horaDe(k.inicia), minutos: k.minutos, cupo: k.cupo,
      coach: k.coach_id ? coaches.get(k.coach_id) ?? null : null, cancelada: k.cancelada, motivo: k.motivo,
      libres: k.cupo === null ? null : prueba ? l.prueba : l.socio, apartadas: x.socios + x.pruebas, en_espera: x.espera.length,
      mia: mia ? (mia.estado as 'apartada' | 'espera') : null, reserva_id: mia?.id ?? null,
      turno: mia?.estado === 'espera' ? x.espera.findIndex((r) => r.id === mia.id) + 1 : null,
    }
  })
}
async function porVenir(o: Op, p: Persona | null, prueba: boolean) {
  await prepara(o)
  const ks = await o.t.lista('clases', {
    inicia: { despues: o.ahora.toISOString(), antes: instante(masDias(o.hoy, o.a.dias_reserva + 1), '00:00').toISOString() }, tipo: { en: TIPOS(p, prueba) },
  }, { orden: 'inicia' })
  return vistas(o, ks, p, prueba)
}
async function delDia(o: Op, fecha: string, tipos?: TipoClase[]) {
  await prepara(o)
  const rango = { desde: instante(fecha, '00:00').toISOString(), antes: instante(masDias(fecha, 1), '00:00').toISOString() }
  return o.t.lista('clases', { inicia: rango, ...(tipos ? { tipo: { en: tipos } } : {}) }, { orden: 'inicia' })
}

/** Lo que se ve sin cuenta: planes, precios, lugares de fundador y clases de la semana. */
export const vitrina = (c: Contexto) => con(c, async (o) => {
  const van = (await o.t.lista('membresias', { fundador: true })).length
  const planes = (await o.t.lista('planes', { activo: true }, { orden: 'orden' })).map((p) => ({ ...p, hoy: precioDe(p, o.a, o.hoy, van, false) }))
  return {
    planes, clases: await porVenir(o, null, true),
    fundador: o.hoy <= o.a.fundador_hasta && van < o.a.lugares_fundador ? { quedan: o.a.lugares_fundador - van, hasta: o.a.fundador_hasta } : null,
  }
})

// ---------- Cuentas ----------
async function persona(o: Op, x: Partial<Persona> & { nombre: string }): Promise<Persona> {
  const f: Persona = {
    id: idNuevo(), user_id: null, tutor_id: null, correo: null, whatsapp: null, busca: '', nacimiento: null, meta: null, talla: null, foto: null,
    codigo: alAzar(8), secreto: secretoNuevo(), pruebas: 1, hits: 0, visitas: 0, ultima_visita: null, coach_id: null, notas: null, fuente: null,
    privacidad_en: null, permiso_fotos: false, stripe_customer_id: null, ghl_contact_id: null, creada: o.ahora.toISOString(), ...x,
  }
  return o.t.crea('personas', { ...f, busca: busca(f) })
}
async function whatsappLibre(o: Op, w: string, menos?: string) {
  const otra = await o.t.una('personas', { whatsapp: w, tutor_id: null })
  if (otra && otra.id !== menos) throw new Aviso('Ese WhatsApp ya tiene una cuenta. Entra con el correo que usaste o pide ayuda en recepción.', 'repetido')
}

/** Quién entró y qué puede abrir. Si recepción ya había hecho su registro, aquí se une con su login. */
export const miCuenta = (c: Contexto) => con(c, async (o) => {
  const q = o.c.quien
  if (!q) throw new Aviso('Entra con tu cuenta.', 'entra')
  let e = await o.t.una('equipo', { user_id: q.user_id })
  if (!e && (e = await o.t.una('equipo', { correo: q.correo, user_id: null }))) await o.t.cambia('equipo', { id: e.id }, { user_id: q.user_id })
  let yo = await o.t.una('personas', { user_id: q.user_id })
  if (!yo && (yo = await o.t.una('personas', { correo: q.correo, user_id: null, tutor_id: null }))) await o.t.cambia('personas', { id: yo.id }, { user_id: q.user_id })
  const todos = yo ? [yo, ...(await o.t.lista('personas', { tutor_id: yo.id }, { orden: 'creada' }))] : []
  const ms = todos.length ? await o.t.lista('membresias', { persona_id: { en: todos.map((p) => p.id) } }) : []
  return {
    correo: q.correo, ahora: o.ahora.toISOString(), equipo: e?.activo ? { nombre: e.nombre, rol: e.rol } : null,
    personas: todos.map((p) => ({ id: p.id, nombre: p.nombre, kid: Boolean(p.tutor_id), estatus: estatusDe(ms.find((m) => m.persona_id === p.id) ?? null, o.hoy, o.a).clave })),
  }
})

export const crearCuenta = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const q = o.c.quien
  if (!q) throw new Aviso('Entra con tu cuenta.', 'entra')
  const nombre = texto(d.nombre, 'Escribe tu nombre.', 2, 80), whatsapp = whatsappDe(d.whatsapp)
  if (d.privacidad !== true) throw new Aviso('Acepta el aviso de privacidad para crear tu cuenta.', 'dato')
  if (await o.t.una('personas', { user_id: q.user_id })) throw new Aviso('Tu cuenta ya existe.', 'repetido')
  await whatsappLibre(o, whatsapp)
  const p = await persona(o, {
    nombre, whatsapp, user_id: q.user_id, correo: q.correo, meta: opcional(d.meta, 120), fuente: opcional(d.fuente, 200), privacidad_en: o.ahora.toISOString(),
  })
  await avisa(o, 'cuenta', p)
  let hijo: Persona | null = null
  if (typeof d.hijo === 'string' && d.hijo.trim()) hijo = await persona(o, { nombre: texto(d.hijo, 'Escribe su nombre.', 2, 80), tutor_id: p.id })
  return { persona: (hijo ?? p).id }
})

export const agregarHijo = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const yo = o.c.quien && (await o.t.una('personas', { user_id: o.c.quien.user_id }))
  if (!yo) throw new Aviso('Primero crea tu cuenta.', 'entra')
  const nombre = texto(d.nombre, 'Escribe su nombre.', 2, 80), hijos = await o.t.lista('personas', { tutor_id: yo.id })
  if (hijos.some((h) => sinAcentos(h.nombre) === sinAcentos(nombre))) throw new Aviso(`${nombre} ya está en tu cuenta.`, 'repetido')
  if (hijos.length >= 6) throw new Aviso('Tu cuenta ya tiene seis. Escríbenos para agregar a alguien más.')
  return { persona: (await persona(o, { nombre, tutor_id: yo.id })).id }
})

/** Recepción registra a quien no trae celular. Cuando entre con ese correo, encontrará su cuenta. */
export const alta = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'recepcion')
  const nombre = texto(d.nombre, 'Escribe su nombre.', 2, 80), correo = correoDe(d.correo), whatsapp = whatsappDe(d.whatsapp)
  if (await o.t.una('personas', { correo, tutor_id: null })) throw new Aviso('Ese correo ya tiene una cuenta. Búscalo por nombre.', 'repetido')
  await whatsappLibre(o, whatsapp)
  const p = await persona(o, { nombre, correo, whatsapp, meta: opcional(d.meta, 120), fuente: 'recepción' })
  await avisa(o, 'cuenta', p)
  return { persona: p.id }
})

export const perfil = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const { p } = await laPersona(o, d.persona, 'recepcion'), x: Partial<Persona> = {}
  if (d.nombre !== undefined) x.nombre = texto(d.nombre, 'Escribe tu nombre.', 2, 80)
  if (d.meta !== undefined) x.meta = opcional(d.meta, 120)
  if (d.talla !== undefined) {
    if (d.talla !== null && !TALLAS.includes(String(d.talla))) throw new Aviso('Elige una talla.', 'dato')
    x.talla = d.talla as string | null
  }
  if (d.whatsapp !== undefined && !p.tutor_id) { x.whatsapp = whatsappDe(d.whatsapp); await whatsappLibre(o, x.whatsapp, p.id) }
  if (d.foto !== undefined) {
    if (d.foto !== null && (typeof d.foto !== 'string' || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d.foto) || d.foto.length >= 90000)) throw new Aviso('Esa foto no se pudo usar. Intenta con otra.', 'dato')
    x.foto = d.foto as string | null
  }
  if (d.permiso_fotos !== undefined) x.permiso_fotos = d.permiso_fotos === true
  await o.t.cambia('personas', { id: p.id }, { ...x, busca: busca({ ...p, ...x }) })
  return {}
})

// ---------- Lo que ve cada persona ----------
const entregaVista = (e: Entrega) => ({ id: e.id, cosa: e.cosa, nombre: COSAS[e.cosa], entregada: e.entregada })
async function expediente(o: Op, p: Persona) {
  const { m, e } = await estado(o, p), prueba = await pruebaDe(o, p)
  const plan = m ? await o.t.una('planes', { clave: m.plan }) : null
  const pareja = m?.grupo ? (await o.t.lista('membresias', { grupo: m.grupo })).find((x) => x.persona_id !== p.id) : undefined
  const vivas = await o.t.lista('reservas', { persona_id: p.id, estado: { en: ['apartada', 'espera'] } })
  const ks = vivas.length ? await o.t.lista('clases', { id: { en: vivas.map((r) => r.clase_id) }, inicia: { despues: new Date(o.ahora.getTime() - 60 * 60e3).toISOString() } }, { orden: 'inicia' }) : []
  const ya = new Set((ks.length ? await o.t.lista('visitas', { persona_id: p.id, clase_id: { en: ks.map((k) => k.id) } }) : []).map((v) => v.clase_id))
  return {
    ahora: o.ahora.toISOString(),
    persona: {
      id: p.id, nombre: p.nombre, kid: Boolean(p.tutor_id), correo: p.correo, whatsapp: p.whatsapp, meta: p.meta, talla: p.talla, foto: p.foto, codigo: p.codigo,
      permiso_fotos: p.permiso_fotos, visitas: p.visitas, ultima_visita: p.ultima_visita, desde: fechaDe(p.creada),
    },
    estatus: e,
    plan: m && plan ? {
      clave: plan.clave, nombre: plan.nombre, precio: m.precio, meses: plan.meses, fundador: m.fundador, forma: m.forma, desde: m.desde, automatico: e.automatico,
      grupo: m.grupo, pareja: pareja ? (await o.t.una('personas', { id: pareja.persona_id }))?.nombre ?? null : null,
      pausas: (await o.t.lista('pausas', { persona_id: p.id, desde: { despues: masMeses(o.hoy, -12) } })).length, pausas_al_ano: o.a.pausas_al_ano,
    } : null,
    prueba: { estado: prueba.estado, clase: prueba.clase ? (await vistas(o, [prueba.clase], p, true))[0]! : null },
    hits: avance(p.hits),
    entregas: (await o.t.lista('entregas', { persona_id: p.id }, { orden: 'creada' })).map(entregaVista),
    reservas: await vistas(o, ks.filter((k) => !ya.has(k.id)), p, e.clave === 'prueba'),
    pagos: (await o.t.lista('pagos', { persona_id: p.id }, { orden: 'fecha', desc: true, limite: 24 }))
      .map((x) => ({ id: x.id, concepto: x.concepto, monto: x.monto, forma: x.forma, estado: x.estado, fecha: fechaDe(x.fecha), hasta: x.hasta, recibo: x.recibo })),
    /** Garantía de fundador: ocho clases en sus primeras cuatro semanas. */
    garantia: m?.fundador && diasEntre(m.desde, o.hoy) <= 28 ? { van: Math.min(8, p.visitas), de: 8, hasta: masDias(m.desde, 28) } : null,
  }
}
export type Expediente = Awaited<ReturnType<typeof expediente>>
export type Panel = Expediente & { secreto: string }

export const panel = (c: Contexto, d: Record<string, unknown>): Promise<Panel> => con(c, async (o) => {
  const { p } = await laPersona(o, d.persona, null)
  return { ...(await expediente(o, p)), secreto: p.secreto }
})
export const clases = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const { p } = await laPersona(o, d.persona, 'coach')
  return porVenir(o, p, (await estado(o, p)).e.clave === 'prueba')
})
/** Los planes con lo que pagaría esta persona hoy. */
export const planes = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const { p } = await laPersona(o, d.persona, 'recepcion'), { m } = await estado(o, p)
  const van = (await o.t.lista('membresias', { fundador: true })).length
  return (await o.t.lista('planes', { activo: true, kids: Boolean(p.tutor_id) }, { orden: 'orden' })).map((x) => ({ ...x, hoy: precioDe(x, o.a, o.hoy, van, m !== null) }))
})
export type PlanVista = Awaited<ReturnType<typeof planes>>[number]

// ---------- Reservas ----------
export const apartar = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const { p } = await laPersona(o, d.persona, 'coach'), clase = id(d.clase)
  await o.t.candado('persona:' + p.id)
  await o.t.candado('clase:' + clase)
  const k = await o.t.una('clases', { id: clase })
  if (!k || k.cancelada) throw new Aviso('Esa clase ya no está disponible.')
  const fecha = fechaDe(k.inicia)
  if (k.inicia <= o.ahora.toISOString()) throw new Aviso('Esa clase ya empezó.')
  if (fecha > masDias(o.hoy, o.a.dias_reserva)) throw new Aviso('Esa clase todavía no abre reservas.')
  const { m, e } = await estado(o, p), prueba = e.clave === 'prueba'
  if (!TIPOS(p, prueba).includes(k.tipo)) throw new Aviso(p.tutor_id ? 'Elige una clase de Kids.' : 'Elige una clase para adultos.')
  const ya = await o.t.una('reservas', { clase_id: k.id, persona_id: p.id, estado: { en: ['apartada', 'espera'] } })
  if (ya) return { estado: ya.estado, clase: k.id }
  if (prueba) {
    const x = await pruebaDe(o, p)
    if (x.estado === 'apartada') throw new Aviso(`Ya apartaste tu clase de prueba: ${cuando(x.clase!)}. Cancélala para elegir otra.`, 'prueba_apartada')
    if (x.estado === 'tomada') throw new Aviso('Ya tomaste tu clase de prueba. Inscríbete para reservar otra.', 'inscribete')
    if (x.estado === 'no_llego') throw new Aviso('Tu clase de prueba ya pasó. Escríbenos para reactivarla o inscríbete.', 'inscribete')
  }
  if (e.clave === 'baja') throw new Aviso('Inscríbete para volver a reservar. Conservas tus HITs.', 'inscribete')
  if (e.clave === 'vencido') throw new Aviso('Paga tu mensualidad y reserva en ese momento.', 'paga')
  if (m?.pausa_desde && m.pausa_hasta && fecha >= m.pausa_desde && fecha < m.pausa_hasta) throw new Aviso(`Tu plan está en pausa hasta el ${textoFecha(m.pausa_hasta)}.`, 'pausa')
  if (e.termina && fecha >= e.termina) throw new Aviso(`Tu plan termina el ${textoFecha(e.termina)}. Continúalo para reservar esa clase.`, 'inscribete')
  const otras = await o.t.lista('reservas', { persona_id: p.id, estado: { en: ['apartada', 'espera'] } })
  if (otras.length && (await o.t.una('clases', { id: { en: otras.map((r) => r.clase_id) }, inicia: k.inicia }))) throw new Aviso('Ya tienes una clase a esa hora.')
  const x = (await ocupacion(o, [k.id])).get(k.id)!, l = lugares(k.cupo, x.socios, x.pruebas, o.a.lugares_prueba)
  const cabe = (prueba ? l.prueba : l.socio) > 0
  if (!cabe && prueba) throw new Aviso('Esa clase se llenó. Elige otra.', 'llena')
  const r = await o.t.crea('reservas', { id: idNuevo(), clase_id: k.id, persona_id: p.id, estado: cabe ? 'apartada' : 'espera', prueba, creada: o.ahora.toISOString(), cancelada_en: null })
  if (prueba) await avisa(o, 'prueba_apartada', p, { clase: cuando(k), inicia: k.inicia }, 'prueba_apartada:' + r.id)
  return { estado: r.estado, clase: k.id }
})

/** Si se libera un lugar, entra quien lleva más tiempo esperando. */
async function promueve(o: Op, k: Clase) {
  if (k.cancelada || k.inicia <= o.ahora.toISOString()) return
  const x = (await ocupacion(o, [k.id])).get(k.id)!
  let hay = lugares(k.cupo, x.socios, x.pruebas, o.a.lugares_prueba).socio
  for (const r of x.espera) {
    if (hay <= 0) return
    const p = (await o.t.una('personas', { id: r.persona_id }))!
    if (!(await estado(o, p)).e.entra) continue
    await o.t.cambia('reservas', { id: r.id }, { estado: 'apartada' })
    await avisa(o, 'lugar_libre', p, { clase: cuando(k), inicia: k.inicia }, 'lugar:' + r.id)
    hay--
  }
}
export const cancelarReserva = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const r0 = await o.t.una('reservas', { id: id(d.reserva) })
  if (!r0) throw NO()
  const { por } = await laPersona(o, r0.persona_id, 'coach')
  await o.t.candado('persona:' + r0.persona_id)
  await o.t.candado('clase:' + r0.clase_id)
  const r = (await o.t.una('reservas', { id: r0.id }))!, k = (await o.t.una('clases', { id: r.clase_id }))!
  if (r.estado === 'cancelada') return {}
  if (!por && k.inicia <= o.ahora.toISOString()) throw new Aviso('Esa clase ya empezó.')
  await o.t.cambia('reservas', { id: r.id }, { estado: 'cancelada', cancelada_en: o.ahora.toISOString() })
  await promueve(o, k)
  return {}
})
async function sueltaReservas(o: Op, p: Persona, desde: string, antes: string | null) {
  const rs = await o.t.lista('reservas', { persona_id: p.id, estado: { en: ['apartada', 'espera'] } })
  for (const r of rs) {
    const k = (await o.t.una('clases', { id: r.clase_id }))!, f = fechaDe(k.inicia)
    if (k.inicia <= o.ahora.toISOString() || f < desde || (antes && f >= antes)) continue
    await o.t.candado('clase:' + k.id)
    await o.t.cambia('reservas', { id: r.id }, { estado: 'cancelada', cancelada_en: o.ahora.toISOString() })
    await promueve(o, k)
  }
}

// ---------- La puerta ----------
export interface Acceso {
  semaforo: 'pasa' | 'cobra' | 'no' | 'info'
  titulo: string; detalle: string; nota: string | null; estatus: Clave | null
  persona: { id: string; nombre: string; foto: string | null; kid: boolean; plan: string; hits: number; meta: string | null } | null
  clase: { id: string; nombre: string; hora: string; fecha: string } | null
  nueva: boolean; visita: string | null
  pagar: { monto: number } | null
  entregas: { id: string; cosa: Cosa; nombre: string; entregada: string | null }[]
  accion: 'cobrar' | 'inscribir' | 'reanudar' | 'mover_prueba' | 'reactivar_prueba' | 'sin_lugar' | null
  opciones: { id: string; nombre: string; hora: string }[]
}
const resumen = (k: Clase) => ({ id: k.id, nombre: k.nombre, hora: horaDe(k.inicia), fecha: fechaDe(k.inicia) })
const vacio: Acceso = { semaforo: 'no', titulo: '', detalle: '', nota: null, estatus: null, persona: null, clase: null, nueva: false, visita: null, pagar: null, entregas: [], accion: null, opciones: [] }

async function entrada(o: Op, p: Persona, por: Equipo, x: { clase?: string; origen: 'pase' | 'recepcion' | 'coach'; mover?: boolean; sin_lugar?: boolean }): Promise<Acceso> {
  await o.t.candado('persona:' + p.id)
  p = (await o.t.una('personas', { id: p.id }))!
  const { m, e } = await estado(o, p), plan = m ? await o.t.una('planes', { clave: m.plan }) : null
  const clases = (await delDia(o, o.hoy, TIPOS(p, false))).filter((k) => !k.cancelada)
  const mias = await o.t.lista('reservas', { persona_id: p.id, estado: { en: ['apartada', 'espera'] }, clase_id: { en: clases.map((k) => k.id) } })
  const t = o.ahora.getTime(), dist = (k: Clase) => Math.abs(Date.parse(k.inicia) - t)
  let k: Clase | null = null
  if (x.clase) {
    k = await o.t.una('clases', { id: x.clase })
    if (!k || k.cancelada) throw new Aviso('Esa clase no está disponible.')
    if (Date.parse(k.inicia) - o.a.minutos_antes * 60e3 > t) throw new Aviso('Esa clase todavía no empieza.')
    if (por.rol !== 'direccion' && diasEntre(fechaDe(k.inicia), o.hoy) > 3) throw new Aviso('Pasaron más de tres días. Pídelo a dirección.')
    if ((k.tipo === 'kids') !== Boolean(p.tutor_id)) throw new Aviso(p.tutor_id ? 'Elige una clase de Kids.' : 'Elige una clase para adultos.')
  } else {
    const ahora = clases.filter((y) => t >= Date.parse(y.inicia) - o.a.minutos_antes * 60e3 && t <= Date.parse(y.inicia) + o.a.minutos_despues * 60e3).sort((a, b) => dist(a) - dist(b))
    k = ahora.find((y) => mias.some((r) => r.clase_id === y.id)) ?? ahora[0] ?? null
  }
  const pendientes = async () => (await o.t.lista('entregas', { persona_id: p.id, entregada: null })).map(entregaVista)
  const r: Acceso = {
    ...vacio, estatus: e.clave, clase: k && resumen(k), entregas: await pendientes(),
    persona: { id: p.id, nombre: p.nombre, foto: p.foto, kid: Boolean(p.tutor_id), plan: plan ? plan.nombre + (m!.fundador ? ', fundador' : '') : e.clave === 'prueba' ? 'Clase de prueba' : '', hits: p.hits, meta: p.meta },
  }
  const ya = k && (await o.t.una('visitas', { persona_id: p.id, clase_id: k.id }))
  if (ya) return { ...r, semaforo: 'pasa', titulo: 'Pasa', detalle: `Ya estaba en la lista desde las ${textoHora(horaDe(ya.creada))}`, nota: `Sus ${ya.hits} HITs ya cuentan. Lleva ${p.hits}.`, visita: ya.id }

  if (e.clave === 'vencido') return { ...r, semaforo: 'no', titulo: 'Cobra antes de entrar', detalle: `Venció el ${textoFecha(masDias(e.limite!, 1))}`, nota: 'Al pagar, su pase se activa en ese momento.', pagar: { monto: e.monto! }, accion: 'cobrar' }
  if (e.clave === 'pausa') return { ...r, semaforo: 'no', titulo: 'En pausa', detalle: `Regresa el ${textoFecha(e.pausa!.hasta)}`, nota: 'Si quiere entrar hoy, quita la pausa.', accion: 'reanudar' }
  if (e.clave === 'baja') return { ...r, semaforo: 'no', titulo: 'Falta inscribirse', detalle: `Su plan terminó el ${textoFecha(e.termina!)}`, nota: 'Regresa sin pagar inscripción y conserva sus HITs.', accion: 'inscribir' }
  let moverA: Reserva | null = null
  if (e.clave === 'prueba') {
    const y = await pruebaDe(o, p)
    if (y.estado === 'tomada') return { ...r, semaforo: 'no', titulo: 'Falta inscribirse', detalle: `Ya tomó su clase de prueba${p.ultima_visita ? ` el ${textoLargo(fechaDe(p.ultima_visita))}` : ''}`, nota: 'Se inscribe aquí mismo y entra a clase.', accion: 'inscribir' }
    if (y.estado === 'no_llego') return { ...r, semaforo: 'no', titulo: 'Su prueba ya pasó', detalle: `La tenía el ${y.clase ? cuando(y.clase) : 'otro día'}`, nota: 'Puedes reactivarla una vez que platiques con la persona.', accion: 'reactivar_prueba' }
    if (k && y.estado === 'apartada' && y.reserva!.clase_id !== k.id) {
      if (!x.mover) return { ...r, semaforo: 'cobra', titulo: 'Su prueba es otro día', detalle: `La apartó para el ${cuando(y.clase!)}`, nota: 'Puede tomarla hoy si la cambias.', accion: 'mover_prueba' }
      moverA = y.reserva
    }
  }
  if (!k) {
    const abiertas = clases.filter((y) => Date.parse(y.inicia) - o.a.minutos_antes * 60e3 <= t)
    return { ...r, semaforo: 'info', titulo: e.clave === 'prueba' ? 'Tiene su clase de prueba' : 'Está al corriente', detalle: 'No hay clase en este momento', nota: abiertas.length ? 'Si vino a una clase de hoy, elígela para sumar sus HITs.' : null, opciones: abiertas.map(resumen) }
  }
  // Lugar
  await o.t.candado('clase:' + k.id)
  const oc = (await ocupacion(o, [k.id])).get(k.id)!, l = lugares(k.cupo, oc.socios, oc.pruebas, 0)
  const mia = oc.vivas.find((y) => y.persona_id === p.id)
  if (mia?.estado !== 'apartada' && l.socio <= 0 && !x.sin_lugar)
    return { ...r, semaforo: 'cobra', titulo: 'La clase está llena', detalle: mia ? 'Está en la lista de espera' : 'No apartó lugar', nota: `Hay ${oc.socios + oc.pruebas} de ${k.cupo} lugares apartados. Tú decides si entra.`, accion: 'sin_lugar' }
  if (moverA) await o.t.cambia('reservas', { id: moverA.id }, { clase_id: k.id })
  else if (mia) await o.t.cambia('reservas', { id: mia.id }, { estado: 'apartada' })
  else await o.t.crea('reservas', { id: idNuevo(), clase_id: k.id, persona_id: p.id, estado: 'apartada', prueba: e.clave === 'prueba', creada: o.ahora.toISOString(), cancelada_en: null })

  // Visita, HITs y premios
  const suma = o.a.hits_por_clase, total = p.hits + suma, primera = p.visitas === 0
  const v = await o.t.crea('visitas', { id: idNuevo(), persona_id: p.id, clase_id: k.id, hits: suma, prueba: e.clave === 'prueba', origen: x.origen, anotada_por: por.id, creada: o.ahora.toISOString() })
  await o.t.cambia('personas', { id: p.id }, { hits: total, visitas: p.visitas + 1, ultima_visita: !p.ultima_visita || p.ultima_visita < k.inicia ? k.inicia : p.ultima_visita, coach_id: p.coach_id ?? k.coach_id })
  const ganados = metasCruzadas(p.hits, total)
  for (const g of ganados)
    if (!(await o.t.una('entregas', { persona_id: p.id, cosa: g.cosa }))) await o.t.crea('entregas', { id: idNuevo(), persona_id: p.id, cosa: g.cosa, creada: o.ahora.toISOString(), entregada: null, entregada_por: null })
  await avisa(o, e.clave === 'prueba' ? 'prueba_tomada' : 'visita', p, { clase: cuando(k), hits: total }, 'visita:' + v.id)
  for (const g of ganados) await avisa(o, 'premio', p, { hits: g.hits, premio: COSAS[g.cosa] }, `premio:${p.id}:${g.hits}`)

  const meta = p.meta ? ` Su meta: ${minuscula(p.meta)}.` : ''
  const tocayo = e.clave === 'prueba' && (await o.t.lista('personas', { busca: { tiene: sinAcentos(p.nombre) }, visitas: { desde: 1 } }))
    .some((q) => q.id !== p.id && Boolean(q.tutor_id) === Boolean(p.tutor_id) && sinAcentos(q.nombre) === sinAcentos(p.nombre))
  const nota = e.clave === 'prueba' ? `Suma sus primeros ${suma} HITs.${meta} Préstale guantes.${tocayo ? ' Ya vino alguien con ese mismo nombre: pregúntale si es su primera vez.' : ''}`
    : `Suma ${suma} HITs y llega a ${total}.${ganados.map((g) => ` Ganó su ${minuscula(COSAS[g.cosa])}.`).join('')}${primera && meta ? ` Es su primera clase.${meta}` : ''}`
  const listo = { ...r, semaforo: 'pasa' as const, titulo: 'Pasa', nota, nueva: true, visita: v.id, entregas: await pendientes(), persona: { ...r.persona!, hits: total } }
  if (e.clave === 'prueba') return { ...listo, detalle: 'Es su clase de prueba' }
  if (e.clave === 'pendiente') return { ...listo, semaforo: 'cobra', titulo: 'Pasa y cobra', detalle: `${m!.cobro_fallido ? 'Su tarjeta no pasó' : 'Le toca pagar'}. Tiene hasta el ${textoFecha(e.limite!)}`, pagar: { monto: e.monto! }, accion: 'cobrar' }
  if (e.termina) return { ...listo, detalle: `Está al corriente. Su plan termina el ${textoFecha(e.termina)}` }
  return { ...listo, detalle: e.clave === 'por_vencer' ? `Está al corriente. ${e.automatico ? 'Su cobro es' : 'Le toca pagar'} el ${textoDia(e.proximo!)}` : 'Está al corriente' }
}

export const leerPase = (c: Contexto, d: Record<string, unknown>): Promise<Acceso> => con(c, async (o) => {
  const por = await equipo(o, 'coach'), q = partesPase(String(d.texto ?? ''))
  const p = q && (await o.t.una('personas', { codigo: q.codigo })), r = p ? revisaPase(q, p.secreto, o.ahora.getTime()) : 'falso'
  if (!p || r === 'falso') return { ...vacio, titulo: 'Ese código no es un pase', detalle: 'Pídele que abra su cuenta y muestre su pase.' }
  if (r === 'viejo') return { ...vacio, titulo: 'Ese pase ya cambió', detalle: 'Puede ser una captura. Pídele que lo abra otra vez en su cuenta.' }
  return entrada(o, p, por, { origen: 'pase' })
})
/** Sin celular, o para corregir la lista: recepción o el coach registran la visita. */
export const registrarVisita = (c: Contexto, d: Record<string, unknown>): Promise<Acceso> => con(c, async (o) => {
  const por = await equipo(o, 'coach'), p = await o.t.una('personas', { id: id(d.persona) })
  if (!p) throw new Aviso('No encontré a esa persona.')
  return entrada(o, p, por, { ...(d.clase ? { clase: id(d.clase) } : {}), origen: por.rol === 'coach' ? 'coach' : 'recepcion', mover: d.mover === true, sin_lugar: d.sin_lugar === true })
})
export const deshacerVisita = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const por = await equipo(o, 'coach'), v = await o.t.una('visitas', { id: id(d.visita) })
  if (!v) return {}
  if (por.rol !== 'direccion' && fechaDe(v.creada) !== o.hoy) throw new Aviso('Solo se puede quitar el mismo día. Pídelo a dirección.')
  await o.t.candado('persona:' + v.persona_id)
  const p = (await o.t.una('personas', { id: v.persona_id }))!, m = await o.t.una('membresias', { persona_id: p.id })
  await o.t.borra('visitas', { id: v.id })
  const quedan = await o.t.lista('visitas', { persona_id: p.id }), hits = quedan.reduce((s, y) => s + y.hits, 0)
  const ks = quedan.length ? await o.t.lista('clases', { id: { en: quedan.map((y) => y.clase_id) } }, { orden: 'inicia', desc: true, limite: 1 }) : []
  await o.t.cambia('personas', { id: p.id }, { hits, visitas: quedan.length, ultima_visita: ks[0]?.inicia ?? null })
  for (const g of METAS) if (hits < g.hits && !(g.cosa === 'playera_ubkn' && m?.plan === 'elite')) await o.t.borra('entregas', { persona_id: p.id, cosa: g.cosa, entregada: null })
  await avisa(o, 'visita_quitada', p, { hits })
  return {}
})
export const reactivarPrueba = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'recepcion')
  const p = await o.t.una('personas', { id: id(d.persona) })
  if (!p) throw new Aviso('No encontré a esa persona.')
  const x = await pruebaDe(o, p)
  if (x.estado === 'tomada') throw new Aviso('Ya tomó su clase de prueba. Solo hay una por persona.')
  if (x.estado === 'no_llego') await o.t.cambia('personas', { id: p.id }, { pruebas: p.pruebas + 1 })
  return {}
})
export const entregar = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const por = await equipo(o, 'recepcion')
  await o.t.cambia('entregas', { id: id(d.entrega), entregada: null }, { entregada: o.ahora.toISOString(), entregada_por: por.id })
  return {}
})

// ---------- Listas del equipo ----------
interface Renglon { id: string; nombre: string; kid: boolean; estatus: Clave; plan: string | null; proximo: string | null; monto: number | null; hits: number; ultima_visita: string | null; whatsapp: string | null }
async function renglones(o: Op, ps: Persona[]): Promise<Renglon[]> {
  if (!ps.length) return []
  const ids = ps.map((p) => p.id), ms = new Map((await o.t.lista('membresias', { persona_id: { en: ids } })).map((m) => [m.persona_id, m]))
  const planes = new Map((await o.t.lista('planes')).map((x) => [x.clave, x.nombre]))
  const tutores = ps.flatMap((p) => p.tutor_id ?? []), ts = new Map((tutores.length ? await o.t.lista('personas', { id: { en: tutores } }) : []).map((x) => [x.id, x]))
  return ps.map((p) => {
    const m = ms.get(p.id) ?? null, e: Estatus = estatusDe(m, o.hoy, o.a)
    return {
      id: p.id, nombre: p.nombre, kid: Boolean(p.tutor_id), estatus: e.clave, plan: m ? planes.get(m.plan) ?? null : null, proximo: e.proximo, monto: e.monto,
      hits: p.hits, ultima_visita: p.ultima_visita && fechaDe(p.ultima_visita), whatsapp: p.whatsapp ?? (p.tutor_id ? ts.get(p.tutor_id)?.whatsapp ?? null : null),
    }
  })
}
export const buscar = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'coach')
  const q = sinAcentos(String(d.texto ?? '')).trim().replace(/^\+?52\s?(?=\d)/, '')
  if (q.length < 2) return []
  const tiene = /^[\d\s-]+$/.test(q) ? q.replace(/\D/g, '') : q
  return renglones(o, await o.t.lista('personas', { busca: { tiene } }, { orden: 'nombre', limite: 12 }))
})
export const ficha = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const por = await equipo(o, 'coach')
  const p = await o.t.una('personas', { id: id(d.persona) })
  if (!p) throw new Aviso('No encontré a esa persona.')
  const vs = await o.t.lista('visitas', { persona_id: p.id }, { orden: 'creada', desc: true, limite: 8 })
  const ks = new Map((vs.length ? await o.t.lista('clases', { id: { en: vs.map((v) => v.clase_id) } }) : []).map((k) => [k.id, k]))
  const tutor = p.tutor_id ? await o.t.una('personas', { id: p.tutor_id }) : null, x = await expediente(o, p)
  return {
    ...x, pagos: por.rol === 'coach' ? [] : x.pagos, notas: p.notas, fuente: p.fuente, coach: p.coach_id ? (await o.t.una('equipo', { id: p.coach_id }))?.nombre ?? null : null,
    tutor: tutor && { id: tutor.id, nombre: tutor.nombre, whatsapp: tutor.whatsapp },
    hijos: (await o.t.lista('personas', { tutor_id: p.id })).map((h) => ({ id: h.id, nombre: h.nombre })),
    visitas: vs.map((v) => ({ ...resumen(ks.get(v.clase_id)!), id: v.id, prueba: v.prueba, hits: v.hits })),
  }
})
export type Ficha = Awaited<ReturnType<typeof ficha>>
export const anotar = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'coach')
  await o.t.cambia('personas', { id: id(d.persona) }, { notas: opcional(d.notas, 1000) })
  return {}
})

export const dia = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'coach')
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(String(d.fecha ?? '')) ? String(d.fecha) : o.hoy, ks = await delDia(o, fecha)
  const vs = ks.length ? await o.t.lista('visitas', { clase_id: { en: ks.map((k) => k.id) } }) : []
  const t = o.ahora.getTime(), abiertas = ks.filter((k) => !k.cancelada && t >= Date.parse(k.inicia) - o.a.minutos_antes * 60e3 && t <= Date.parse(k.inicia) + o.a.minutos_despues * 60e3)
  abiertas.sort((a, b) => Math.abs(Date.parse(a.inicia) - t) - Math.abs(Date.parse(b.inicia) - t))
  return {
    ahora: o.ahora.toISOString(), fecha, actual: abiertas[0]?.id ?? null,
    clases: (await vistas(o, ks, null, false)).map((k) => ({ ...k, llegaron: vs.filter((v) => v.clase_id === k.id).length })),
    entregas: await porEntregar(o),
  }
})
async function porEntregar(o: Op) {
  const es = await o.t.lista('entregas', { entregada: null }, { orden: 'creada' })
  const ps = new Map((es.length ? await o.t.lista('personas', { id: { en: es.map((e) => e.persona_id) } }) : []).map((p) => [p.id, p]))
  return es.map((e) => ({ ...entregaVista(e), persona: e.persona_id, quien: ps.get(e.persona_id)!.nombre, talla: ps.get(e.persona_id)!.talla }))
}
/** La lista de una clase: quién apartó, quién ya llegó y quién viene por primera vez. */
export const lista = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'coach')
  const k = await o.t.una('clases', { id: id(d.clase) })
  if (!k) throw new Aviso('No encontré esa clase.')
  const rs = await o.t.lista('reservas', { clase_id: k.id, estado: { en: ['apartada', 'espera'] } }, { orden: 'creada' }), vs = await o.t.lista('visitas', { clase_id: k.id })
  const ids = [...new Set([...rs.map((r) => r.persona_id), ...vs.map((v) => v.persona_id)])]
  const ps = ids.length ? await o.t.lista('personas', { id: { en: ids } }) : [], rg = new Map((await renglones(o, ps)).map((r) => [r.id, r]))
  return {
    clase: (await vistas(o, [k], null, false))[0]!, guardados: k.cupo && k.tipo !== 'evento' ? o.a.lugares_prueba : 0,
    personas: ids.map((x) => {
      const p = ps.find((y) => y.id === x)!, r = rs.find((y) => y.persona_id === x), v = vs.find((y) => y.persona_id === x)
      return { ...rg.get(x)!, meta: p.meta, foto: p.foto, prueba: r?.prueba ?? v?.prueba ?? false, primera: p.visitas - (v ? 1 : 0) === 0, reserva: r?.estado ?? null, reserva_id: r?.id ?? null, visita: v?.id ?? null, visita_hora: v ? horaDe(v.creada) : null }
    }).sort((a, b) => Number(a.reserva === 'espera') - Number(b.reserva === 'espera') || Number(b.primera) - Number(a.primera) || a.nombre.localeCompare(b.nombre, 'es')),
  }
})
export type Lista = Awaited<ReturnType<typeof lista>>

/** Quién lleva cinco días o más sin venir, para escribirle. */
export const faltan = (c: Contexto) => con(c, async (o) => {
  await equipo(o, 'coach')
  const ms = (await o.t.lista('membresias')).filter((m) => estatusDe(m, o.hoy, o.a).entra)
  const ps = ms.length ? await o.t.lista('personas', { id: { en: ms.map((m) => m.persona_id) } }) : [], rg = new Map((await renglones(o, ps)).map((r) => [r.id, r]))
  const coaches = new Map((await o.t.lista('equipo')).map((e) => [e.id, e.nombre]))
  const rs = ps.length ? await o.t.lista('reservas', { persona_id: { en: ps.map((p) => p.id) }, estado: 'apartada' }) : []
  const ks = rs.length ? await o.t.lista('clases', { id: { en: rs.map((r) => r.clase_id) }, inicia: { despues: o.ahora.toISOString() } }, { orden: 'inicia' }) : []
  return ps.map((p) => {
    const desde = p.ultima_visita ? fechaDe(p.ultima_visita) : ms.find((m) => m.persona_id === p.id)!.desde
    const k = ks.find((y) => rs.some((r) => r.persona_id === p.id && r.clase_id === y.id))
    return { ...rg.get(p.id)!, dias: diasEntre(desde, o.hoy), meta: p.meta, coach: p.coach_id ? coaches.get(p.coach_id) ?? null : null, proxima: k ? { fecha: fechaDe(k.inicia), hora: horaDe(k.inicia) } : null }
  }).filter((x) => x.dias >= 5).sort((a, b) => b.dias - a.dias)
})
export type Falta = Awaited<ReturnType<typeof faltan>>[number]

// ---------- Dirección ----------
export const socios = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'recepcion')
  const todos = await renglones(o, await o.t.lista('personas', {}, { orden: 'nombre' }))
  const q = sinAcentos(String(d.texto ?? '')).trim(), cuenta: Partial<Record<Clave, number>> = {}
  for (const x of todos) cuenta[x.estatus] = (cuenta[x.estatus] ?? 0) + 1
  return { cuenta, total: todos.length, personas: todos.filter((x) => (!d.estatus || x.estatus === d.estatus) && (!q || sinAcentos(x.nombre).includes(q))) }
})
export const numeros = (c: Contexto) => con(c, async (o) => {
  await equipo(o, 'direccion')
  const ms = await o.t.lista('membresias'), planes = new Map((await o.t.lista('planes')).map((p) => [p.clave, p]))
  const es = ms.map((m) => ({ m, e: estatusDe(m, o.hoy, o.a) })), activos = es.filter((x) => x.e.clave !== 'baja'), cobrables = activos.filter((x) => x.e.clave !== 'pausa' && !x.e.termina)
  const mensual = (m: Membresia) => m.precio / (planes.get(m.plan)?.meses ?? 1)
  const deben = es.filter((x) => x.e.clave === 'pendiente' || x.e.clave === 'vencido')
  const hace30 = masDias(o.hoy, -30), hace28 = instante(masDias(o.hoy, -28), '00:00').toISOString()
  const pruebas = (await o.t.lista('visitas', { prueba: true })).filter((v) => fechaDe(v.creada) >= hace30)
  const ks = (await o.t.lista('clases', { inicia: { desde: hace28, antes: o.ahora.toISOString() }, cancelada: false })), vs = ks.length ? await o.t.lista('visitas', { clase_id: { en: ks.map((k) => k.id) } }) : []
  const horas = new Map<string, { clases: number; visitas: number; cupo: number }>()
  for (const k of ks) {
    if (k.tipo === 'evento' || !k.cupo) continue
    const h = horaDe(k.inicia), x = horas.get(h) ?? { clases: 0, visitas: 0, cupo: 0 }
    x.clases++; x.cupo += k.cupo; x.visitas += vs.filter((v) => v.clase_id === k.id).length
    horas.set(h, x)
  }
  const pagos = await o.t.lista('pagos', { estado: 'pagado', fecha: { desde: instante(o.hoy.slice(0, 8) + '01', '00:00').toISOString() } })
  const cuenta: Partial<Record<Clave, number>> = {}
  for (const x of await renglones(o, await o.t.lista('personas'))) cuenta[x.estatus] = (cuenta[x.estatus] ?? 0) + 1
  return {
    cuenta, activos: activos.length, ingreso: Math.round(cobrables.reduce((s, x) => s + mensual(x.m), 0)), cobrado: pagos.reduce((s, p) => s + p.monto, 0),
    deben: { personas: deben.length, monto: deben.reduce((s, x) => s + x.m.precio, 0) },
    nuevos: ms.filter((m) => m.desde >= hace30).length, bajas: ms.filter((m) => m.cancelada && fechaDe(m.cancelada) >= hace30).length,
    pruebas: { tomadas: pruebas.length, inscritas: pruebas.filter((v) => ms.some((m) => m.persona_id === v.persona_id)).length },
    horas: [...horas].sort(([a], [b]) => (a < b ? -1 : 1)).map(([hora, x]) => ({ hora, promedio: x.visitas / x.clases, cupo: x.cupo / x.clases })),
    planes: [...planes.values()].map((p) => ({ nombre: p.nombre, personas: activos.filter((x) => x.m.plan === p.clave).length })).filter((p) => p.personas),
    fundadores: { van: ms.filter((m) => m.fundador).length, de: o.a.lugares_fundador, hasta: o.a.fundador_hasta },
    avisos_con_error: (await o.t.lista('envios', { enviado: null })).filter((x) => x.error).length,
  }
})
export type Numeros = Awaited<ReturnType<typeof numeros>>

export const horario = (c: Contexto) => con(c, async (o) => {
  await equipo(o, 'recepcion')
  return { horario: await o.t.lista('horario', { activo: true }, { orden: 'hora' }), coaches: (await o.t.lista('equipo', { activo: true }, { orden: 'nombre' })).map((e) => ({ id: e.id, nombre: e.nombre })) }
})
async function reservasVivas(o: Op, horario_id: string) {
  const ks = await o.t.lista('clases', { horario_id, inicia: { despues: o.ahora.toISOString() } })
  const oc = await ocupacion(o, ks.map((k) => k.id))
  return { ks, n: [...oc.values()].reduce((s, x) => s + x.vivas.length, 0) }
}
export const guardarHorario = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'direccion')
  const f = {
    nombre: texto(d.nombre, 'Escribe el nombre de la clase.', 2, 60), tipo: d.tipo as TipoClase, dia: Number(d.dia), hora: String(d.hora ?? ''), minutos: Number(d.minutos ?? 60),
    cupo: d.cupo === null || d.cupo === '' || d.cupo === undefined ? null : Number(d.cupo), coach_id: d.coach_id ? id(d.coach_id) : null,
  }
  if (!['adultos', 'kids', 'evento'].includes(f.tipo) || !(f.dia >= 1 && f.dia <= 7 && Number.isInteger(f.dia)) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(f.hora)) throw new Aviso('Revisa el día y la hora.', 'dato')
  if (!(Number.isInteger(f.minutos) && f.minutos >= 15 && f.minutos <= 240)) throw new Aviso('Revisa la duración.', 'dato')
  if (f.cupo !== null && !(Number.isInteger(f.cupo) && f.cupo >= 1 && f.cupo <= 200)) throw new Aviso('Revisa el cupo.', 'dato')
  await o.t.candado('horario')
  if (!d.id) { await o.t.crea('horario', { id: idNuevo(), activo: true, ...f }); await prepara(o); return {} }
  const h = await o.t.una('horario', { id: id(d.id) })
  if (!h) throw new Aviso('No encontré esa clase.')
  const { ks, n } = await reservasVivas(o, h.id)
  if (h.dia !== f.dia || h.hora !== f.hora || h.tipo !== f.tipo) {
    if (n) throw new Aviso(`Hay ${n} ${n === 1 ? 'reserva' : 'reservas'} en esa clase. Cancela primero esas fechas para avisarles.`, 'reservas')
    if (ks.length) await o.t.borra('clases', { id: { en: ks.map((k) => k.id) } })
  } else if (ks.length) await o.t.cambia('clases', { id: { en: ks.map((k) => k.id) } }, { nombre: f.nombre, minutos: f.minutos, cupo: f.cupo, coach_id: f.coach_id })
  await o.t.cambia('horario', { id: h.id }, f)
  await prepara(o)
  return {}
})
export const quitarHorario = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'direccion')
  await o.t.candado('horario')
  const { ks, n } = await reservasVivas(o, id(d.id))
  if (n) throw new Aviso(`Hay ${n} ${n === 1 ? 'reserva' : 'reservas'} en esa clase. Cancela primero esas fechas para avisarles.`, 'reservas')
  if (ks.length) await o.t.borra('clases', { id: { en: ks.map((k) => k.id) } })
  await o.t.cambia('horario', { id: id(d.id) }, { activo: false })
  return {}
})
/** Un día feriado o un imprevisto: se cancela la clase, se avisa y nadie pierde su clase de prueba. */
export const cancelarClase = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  await equipo(o, 'recepcion')
  const clase = id(d.clase), motivo = texto(d.motivo, 'Escribe el motivo: se incluye en el mensaje.', 3, 120)
  await o.t.candado('clase:' + clase)
  const k = await o.t.una('clases', { id: clase })
  if (!k) throw new Aviso('No encontré esa clase.')
  if (await o.t.una('visitas', { clase_id: k.id })) throw new Aviso('Ya hay visitas en esa clase.')
  await o.t.cambia('clases', { id: k.id }, { cancelada: true, motivo })
  const rs = await o.t.cambia('reservas', { clase_id: k.id, estado: { en: ['apartada', 'espera'] } }, { estado: 'cancelada', cancelada_en: o.ahora.toISOString() })
  for (const r of rs) await avisa(o, 'clase_cancelada', (await o.t.una('personas', { id: r.persona_id }))!, { clase: cuando(k), motivo }, 'clase_cancelada:' + r.id)
  return { avisadas: rs.length }
})

export const equipoLista = (c: Contexto) => con(c, async (o) => {
  const yo = await equipo(o, 'direccion')
  return (await o.t.lista('equipo', {}, { orden: 'nombre' })).map((e) => ({ id: e.id, nombre: e.nombre, correo: e.correo, rol: e.rol, activo: e.activo, entro: Boolean(e.user_id), yo: e.id === yo.id }))
})
export const guardarEquipo = (c: Contexto, d: Record<string, unknown>) => con(c, async (o) => {
  const yo = await equipo(o, 'direccion')
  const f = { nombre: texto(d.nombre, 'Escribe el nombre.', 2, 80), correo: correoDe(d.correo), rol: d.rol as Rol, activo: d.activo !== false }
  if (!(f.rol in NIVEL)) throw new Aviso('Elige un puesto.', 'dato')
  const otro = await o.t.una('equipo', { correo: f.correo })
  if (otro && otro.id !== d.id) throw new Aviso('Ese correo ya está en el equipo.', 'repetido')
  if (!d.id) { await o.t.crea('equipo', { id: idNuevo(), user_id: null, creado: o.ahora.toISOString(), ...f }); return {} }
  if (id(d.id) === yo.id && (f.rol !== 'direccion' || !f.activo)) throw new Aviso('No puedes quitarte a ti el acceso de dirección.')
  const antes = await o.t.una('equipo', { id: id(d.id) })
  await o.t.cambia('equipo', { id: id(d.id) }, antes && antes.correo !== f.correo ? { ...f, user_id: null } : f)
  return {}
})

// ---------- Cobros ----------
interface Alta {
  persona: string; plan: string; precio: number; inscripcion: number; fundador: boolean; forma: Forma; grupo: string | null
  sub: string | null; cliente: string | null; hasta: string | null; referencia: string | null; recibo: string | null; por?: string | null
}
async function esperaPago(o: Op, referencia: string | null) {
  return referencia ? o.t.una('pagos', { referencia }) : null
}
/** Alguien se inscribió y ya pagó. Si Stripe avisa dos veces, la segunda no cambia nada.
 *  Regresa la mensualidad automática que hay que terminar cuando alguien cambia a Élite. */
export async function activar(o: Op, x: Alta): Promise<string | null> {
  await o.t.candado('persona:' + x.persona)
  const p = await o.t.una('personas', { id: x.persona }), plan = await o.t.una('planes', { clave: x.plan })
  if (!p || !plan) throw new Error('Pago sin persona o sin plan')
  const previo = await esperaPago(o, x.referencia)
  if (previo && previo.estado === 'pagado') return null
  const antes = await o.t.una('membresias', { persona_id: p.id }), nueva = !antes, ea = estatusDe(antes, o.hoy, o.a)
  const m = {
    plan: plan.clave, fundador: x.fundador, precio: x.precio, forma: x.forma, desde: nueva || ea.clave === 'baja' ? o.hoy : antes.desde,
    pagado_hasta: x.hasta ?? masMeses(ea.entra && ea.proximo! > o.hoy ? ea.proximo! : o.hoy, plan.meses), cobro_fallido: null, pausa_desde: null, pausa_hasta: null, cancelada: null, motivo: null, grupo: x.grupo, stripe_subscription_id: x.sub,
  }
  const fila = { ...m, dia: diaDelMes(m.pagado_hasta) }
  if (nueva) await o.t.crea('membresias', { id: idNuevo(), persona_id: p.id, creada: o.ahora.toISOString(), ...fila })
  else await o.t.cambia('membresias', { id: antes.id }, fila)
  const concepto = plan.meses === 12 ? `${plan.nombre}, un año` : x.inscripcion ? `Inscripción y primer mes, ${plan.nombre}` : `Primera mensualidad, ${plan.nombre}`
  await anota(o, p, { concepto, monto: x.precio + x.inscripcion, forma: x.forma, hasta: m.pagado_hasta, referencia: x.referencia, recibo: x.recibo, por: x.por ?? null }, previo?.id)
  if (x.cliente) { const q = await pagadorDe(o, p); if (!q.stripe_customer_id) await o.t.cambia('personas', { id: q.id }, { stripe_customer_id: x.cliente }) }
  for (const cosa of ['guantes', ...(plan.clave === 'elite' ? ['playera_ubkn'] : [])] as Cosa[])
    if ((nueva || cosa !== 'guantes') && !(await o.t.una('entregas', { persona_id: p.id, cosa }))) await o.t.crea('entregas', { id: idNuevo(), persona_id: p.id, cosa, creada: o.ahora.toISOString(), entregada: null, entregada_por: null })
  // Si ya tenía su prueba apartada, la conserva como clase normal.
  const futuras = await o.t.lista('reservas', { persona_id: p.id, prueba: true, estado: 'apartada' })
  for (const r of futuras) if ((await o.t.una('clases', { id: r.clase_id }))!.inicia > o.ahora.toISOString()) await o.t.cambia('reservas', { id: r.id }, { prueba: false })
  await avisa(o, 'inscrito', p, { plan: plan.nombre, fundador: x.fundador, pago: x.precio + x.inscripcion, regresa: !nueva })
  return antes?.stripe_subscription_id && antes.stripe_subscription_id !== x.sub ? antes.stripe_subscription_id : null
}
async function anota(o: Op, p: Persona, x: { concepto: string; monto: number; forma: Forma; hasta: string | null; referencia: string | null; recibo: string | null; por: string | null; estado?: 'pagado' | 'pendiente' }, previo?: string) {
  const f = { concepto: x.concepto, monto: x.monto, forma: x.forma, estado: x.estado ?? ('pagado' as const), fecha: o.ahora.toISOString(), hasta: x.hasta, referencia: x.referencia, recibo: x.recibo, anotado_por: x.por }
  if (previo) await o.t.cambia('pagos', { id: previo }, f)
  else await o.t.crea('pagos', { id: idNuevo(), persona_id: p.id, ...f })
}
/** Entró una mensualidad. Con Stripe la fecha la dice Stripe; sin tarjeta se cuenta un mes más. */
export async function pagoRecibido(o: Op, m: Membresia, x: { monto: number; forma: Forma; hasta?: string | null; referencia: string | null; recibo?: string | null; por?: string | null }) {
  await o.t.candado('persona:' + m.persona_id)
  const previo = await esperaPago(o, x.referencia)
  if (previo && previo.estado === 'pagado') return
  m = (await o.t.una('membresias', { id: m.id }))!
  const p = (await o.t.una('personas', { id: m.persona_id }))!, plan = (await o.t.una('planes', { clave: m.plan }))!
  const e = estatusDe(m, o.hoy, o.a), desdeHoy = e.clave === 'vencido' || e.clave === 'baja'
  const hasta = x.hasta ?? masMeses(desdeHoy ? o.hoy : m.pagado_hasta, plan.meses, desdeHoy ? diaDelMes(o.hoy) : m.dia)
  const nuevo = hasta > m.pagado_hasta ? hasta : m.pagado_hasta
  await o.t.cambia('membresias', { id: m.id }, { pagado_hasta: nuevo, cobro_fallido: null, ...(x.hasta || desdeHoy ? { dia: diaDelMes(nuevo) } : {}) })
  await anota(o, p, { concepto: plan.meses === 12 ? `${plan.nombre}, un año` : `Mensualidad, ${plan.nombre}`, monto: x.monto, forma: x.forma, hasta: nuevo, referencia: x.referencia, recibo: x.recibo ?? null, por: x.por ?? null }, previo?.id)
  await avisa(o, 'pago', p, { monto: x.monto, proximo: nuevo })
}
export async function pagoFallido(o: Op, m: Membresia, clave: string) {
  const p = (await o.t.una('personas', { id: m.persona_id }))!
  if (!m.cobro_fallido) await o.t.cambia('membresias', { id: m.id }, { cobro_fallido: o.ahora.toISOString() })
  await avisa(o, 'cobro_fallido', p, { monto: m.precio, limite: masDias(m.pagado_hasta, o.a.dias_margen) }, 'cobro_fallido:' + clave)
}
/** Generó su ficha de OXXO y todavía no la paga. */
export async function pagoPendiente(o: Op, persona_id: string, x: { concepto: string; monto: number; referencia: string; recibo: string | null }) {
  const p = await o.t.una('personas', { id: persona_id })
  if (!p || (await esperaPago(o, x.referencia))) return
  await anota(o, p, { ...x, forma: 'oxxo', hasta: null, por: null, estado: 'pendiente' })
}
export const pagoVencido = (o: Op, referencia: string) => o.t.cambia('pagos', { referencia, estado: 'pendiente' }, { estado: 'vencido' })
/** Alguien cambió la cancelación desde el panel de Stripe. */
export async function cambioSub(o: Op, sub: string, cancela: boolean) {
  const m = await o.t.una('membresias', { stripe_subscription_id: sub })
  if (m && cancela !== Boolean(m.cancelada)) await o.t.cambia('membresias', { id: m.id }, { cancelada: cancela ? o.ahora.toISOString() : null })
}
export const pagoDevuelto = (o: Op, referencia: string) => o.t.cambia('pagos', { referencia }, { estado: 'devuelto' })
export async function terminoSub(o: Op, sub: string) {
  const m = await o.t.una('membresias', { stripe_subscription_id: sub })
  if (!m) return
  await o.t.cambia('membresias', { id: m.id }, { cancelada: m.cancelada ?? o.ahora.toISOString(), motivo: m.motivo ?? 'Terminó en Stripe', stripe_subscription_id: null })
  await avisa(o, 'baja', (await o.t.una('personas', { id: m.persona_id }))!, {}, `baja:${m.id}:${m.pagado_hasta}`)
}
/** Cada aviso de Stripe se atiende una sola vez, junto con lo que cambia. */
export const conStripe = (c: Contexto, evento: { id: string; tipo: string }, f: (o: Op) => Promise<void>) => con(c, async (o) => {
  await o.t.candado('stripe:' + evento.id)
  if (await o.t.una('stripe_eventos', { id: evento.id })) return false
  await o.t.crea('stripe_eventos', { id: evento.id, tipo: evento.tipo, recibido: o.ahora.toISOString() })
  await f(o)
  return true
})

async function pedido(o: Op, d: Record<string, unknown>) {
  const { p } = await laPersona(o, d.persona, 'recepcion'), { m, e } = await estado(o, p)
  const plan = await o.t.una('planes', { clave: String(d.plan ?? ''), activo: true })
  if (!plan || plan.kids !== Boolean(p.tutor_id)) throw new Aviso('Elige un plan.', 'dato')
  // Con un plan vigente solo se puede subir a Élite: el año empieza cuando termina lo que ya pagó.
  if (m && e.clave !== 'baja' && !(plan.clave === 'elite' && m.plan !== 'elite' && e.clave !== 'pausa')) throw new Aviso(e.termina ? 'Tu plan sigue vigente. Puedes continuarlo en Pagos.' : 'Ya tiene un plan activo.', 'activo')
  let grupo: string | null = null
  if (plan.pareja) {
    const codigo = opcional(d.pareja, 12)?.toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (codigo) {
      const otras = (await o.t.lista('membresias', { grupo: codigo })).filter((x) => x.persona_id !== p.id && estatusDe(x, o.hoy, o.a).clave !== 'baja')
      if (!otras.length) throw new Aviso('No encontré ese código. Pídele a tu pareja de 2x1 que lo revise en Pagos.', 'dato')
      if (otras.length > 1) throw new Aviso('Ese código ya lo usaron dos personas.', 'dato')
      grupo = codigo
    } else grupo = alAzar(6)
  }
  const van = (await o.t.lista('membresias', { fundador: true })).length
  return { p, m, plan, grupo, precio: precioDe(plan, o.a, o.hoy, van, m !== null), pagador: await pagadorDe(o, p) }
}
const TOPE_OXXO = 10000
const cabeEnOxxo = (forma: Forma, monto: number) => {
  if (forma === 'oxxo' && monto > TOPE_OXXO) throw new Aviso('OXXO recibe hasta $10,000 por pago. Élite se paga con tarjeta o transferencia.', 'dato')
}
export const inscribir = async (c: Contexto, d: Record<string, unknown>) => {
  const forma = formaDe(d.forma, ['tarjeta', 'oxxo'] as const), x = await con(c, (o) => pedido(o, d))
  cabeEnOxxo(forma, x.precio.total)
  return c.cobrador.inscribir({ pagador: x.pagador, persona: x.p, plan: x.plan, precio: x.precio.precio, inscripcion: x.precio.inscripcion, fundador: x.precio.fundador, grupo: x.grupo, forma })
}
export const pagar = async (c: Contexto, d: Record<string, unknown>) => {
  const forma = formaDe(d.forma, ['tarjeta', 'oxxo'] as const)
  const x = await con(c, async (o) => {
    const { p } = await laPersona(o, d.persona, 'recepcion'), { m, e } = await estado(o, p)
    if (!m || e.clave === 'baja') throw new Aviso('Elige un plan para inscribirte.', 'inscribete')
    if (e.automatico && e.clave !== 'pendiente' && e.clave !== 'vencido') throw new Aviso(`La tarjeta se cobra sola el ${textoFecha(e.proximo!)}.`, 'automatico')
    return { p, m, plan: (await o.t.una('planes', { clave: m.plan }))!, pagador: await pagadorDe(o, p) }
  })
  cabeEnOxxo(forma, x.m.precio)
  if (x.m.stripe_subscription_id && forma === 'tarjeta') { const f = await c.cobrador.facturaAbierta(x.m.stripe_subscription_id); if (f) return f }
  return c.cobrador.pagar({ pagador: x.pagador, persona: x.p, plan: x.plan, monto: x.m.precio, forma })
}
export const cambiarTarjeta = async (c: Contexto, d: Record<string, unknown>) => {
  const cliente = await con(c, async (o) => (await pagadorDe(o, (await laPersona(o, d.persona, 'recepcion')).p)).stripe_customer_id)
  if (!cliente) throw new Aviso('Todavía no hay una tarjeta guardada.')
  return c.cobrador.tarjeta({ cliente })
}
/** Efectivo o transferencia en recepción. El estatus cambia igual que con tarjeta. */
export const cobrar = async (c: Contexto, d: Record<string, unknown>) => {
  const forma = formaDe(d.forma, ['efectivo', 'transferencia'] as const)
  // La pantalla manda una clave por cobro: si alguien toca dos veces, se anota uno.
  const referencia = d.clave ? 'caja:' + id(d.clave) : null
  const x = await con(c, async (o) => {
    const por = await equipo(o, 'recepcion'), p = await o.t.una('personas', { id: id(d.persona) })
    if (!p) throw new Aviso('No encontré a esa persona.')
    const { m, e } = await estado(o, p)
    if (m && e.clave !== 'baja' && (!d.plan || d.plan === m.plan)) {
      if (m.stripe_subscription_id) return { por, m, monto: m.precio, sub: m.stripe_subscription_id, vieja: null }
      await pagoRecibido(o, m, { monto: m.precio, forma, referencia, por: por.id })
      return { por, m, monto: m.precio, sub: null, vieja: null }
    }
    const y = await pedido(o, d)
    const vieja = await activar(o, { persona: p.id, plan: y.plan.clave, precio: y.precio.precio, inscripcion: y.precio.inscripcion, fundador: y.precio.fundador, forma, grupo: y.grupo, sub: null, cliente: null, hasta: null, referencia, recibo: null, por: por.id })
    return { por, m: null, monto: y.precio.total, sub: null, vieja }
  })
  if (x.vieja) await c.cobrador.terminar(x.vieja)
  if (x.sub) {
    const f = await c.cobrador.pagadaAparte(x.sub, forma)
    if (!f) throw new Aviso(`Su tarjeta se cobra sola el ${textoFecha(x.m!.pagado_hasta)}. No hay nada pendiente.`, 'automatico')
    await con(c, (o) => pagoRecibido(o, x.m!, { monto: x.monto, forma, hasta: f.hasta, referencia: f.referencia, por: x.por.id }))
  }
  return { monto: x.monto }
}

// ---------- Pausar, regresar y cancelar ----------
export const pausar = async (c: Contexto, d: Record<string, unknown>) => {
  const x = await con(c, async (o) => {
    const { p } = await laPersona(o, d.persona, 'recepcion'), { m, e } = await estado(o, p)
    if (!m || e.termina || (e.clave !== 'corriente' && e.clave !== 'por_vencer')) throw new Aviso('Para pausar, el plan tiene que estar al corriente.')
    const van = await o.t.lista('pausas', { persona_id: p.id, desde: { despues: masMeses(o.hoy, -12) } })
    if (van.length >= o.a.pausas_al_ano) throw new Aviso(`Ya usaste tus ${o.a.pausas_al_ano} pausas de este año.`)
    return { p, m, desde: o.hoy, hasta: masMeses(o.hoy, 1), proximo: masMeses(m.pagado_hasta, 1, m.dia) }
  })
  if (x.m.stripe_subscription_id) await c.cobrador.mover(x.m.stripe_subscription_id, x.proximo)
  return con(c, async (o) => {
    await o.t.cambia('membresias', { id: x.m.id }, { pausa_desde: x.desde, pausa_hasta: x.hasta, pagado_hasta: x.proximo })
    await o.t.crea('pausas', { id: idNuevo(), persona_id: x.p.id, desde: x.desde, hasta: x.hasta, creada: o.ahora.toISOString() })
    await sueltaReservas(o, x.p, x.desde, x.hasta)
    await avisa(o, 'pausa', x.p, { regresa: x.hasta })
    return { hasta: x.hasta, proximo: x.proximo }
  })
}
/** Regresa antes: el cobro se recorre los días que no usó de la pausa. */
export const reanudar = async (c: Contexto, d: Record<string, unknown>) => {
  const x = await con(c, async (o) => {
    const { p } = await laPersona(o, d.persona, 'recepcion'), { m, e } = await estado(o, p)
    if (!m || e.clave !== 'pausa') throw new Aviso('El plan no está en pausa.')
    const f = masDias(m.pagado_hasta, -diasEntre(o.hoy, m.pausa_hasta!))
    return { p, m, hoy: o.hoy, proximo: f > o.hoy ? f : masDias(o.hoy, 1) }
  })
  if (x.m.stripe_subscription_id) await c.cobrador.mover(x.m.stripe_subscription_id, x.proximo)
  return con(c, async (o) => {
    await o.t.cambia('membresias', { id: x.m.id }, { pausa_desde: null, pausa_hasta: null, pagado_hasta: x.proximo, dia: diaDelMes(x.proximo) })
    const ult = (await o.t.lista('pausas', { persona_id: x.p.id }, { orden: 'desde', desc: true, limite: 1 }))[0]
    if (ult) { if (ult.desde === x.hoy) await o.t.borra('pausas', { id: ult.id }); else await o.t.cambia('pausas', { id: ult.id }, { hasta: x.hoy }) }
    await avisa(o, 'regreso', x.p, { proximo: x.proximo })
    return { proximo: x.proximo }
  })
}
/** Cancelar es inmediato: no hay más cobros. Entrena hasta terminar lo que ya pagó. */
export const cancelarPlan = async (c: Contexto, d: Record<string, unknown>) => {
  const x = await con(c, async (o) => {
    const { p } = await laPersona(o, d.persona, 'recepcion'), { m, e } = await estado(o, p)
    if (!m || e.clave === 'baja' || e.termina) throw new Aviso('No hay un plan activo que cancelar.')
    return { p, m, e }
  })
  const debe = x.e.clave === 'pendiente' || x.e.clave === 'vencido'
  if (x.m.stripe_subscription_id) await (debe ? c.cobrador.terminar(x.m.stripe_subscription_id) : c.cobrador.cancelar(x.m.stripe_subscription_id, true))
  return con(c, async (o) => {
    await o.t.cambia('membresias', { id: x.m.id }, { cancelada: o.ahora.toISOString(), motivo: opcional(d.motivo, 300), pausa_desde: null, pausa_hasta: null, ...(debe ? { stripe_subscription_id: null } : {}) })
    await sueltaReservas(o, x.p, x.m.pagado_hasta, null)
    await avisa(o, 'cancelacion', x.p, { motivo: opcional(d.motivo, 300), entrena_hasta: x.m.pagado_hasta })
    return { termina: x.m.pagado_hasta }
  })
}
export const seguir = async (c: Contexto, d: Record<string, unknown>) => {
  const x = await con(c, async (o) => {
    const { p } = await laPersona(o, d.persona, 'recepcion'), { m, e } = await estado(o, p)
    if (!m || !e.termina || e.clave === 'baja') throw new Aviso('Elige un plan para inscribirte.', 'inscribete')
    return { p, m }
  })
  if (x.m.stripe_subscription_id) await c.cobrador.cancelar(x.m.stripe_subscription_id, false)
  return con(c, async (o) => {
    await o.t.cambia('membresias', { id: x.m.id }, { cancelada: null, motivo: null })
    await avisa(o, 'sigue', x.p)
    return {}
  })
}

// ---------- Lo que se revisa solo, varias veces al día ----------
export const tareas = (c: Contexto) => con(c, async (o) => {
  await prepara(o)
  // De noche no sale ningún mensaje.
  if (horaDe(o.ahora) < '08:00' || horaDe(o.ahora) > '21:30') return {}
  const ms = await o.t.lista('membresias'), ps = new Map((await o.t.lista('personas')).map((p) => [p.id, p])), n = diaSemana(o.hoy)
  const lunes = masDias(o.hoy, 1 - n), desdeLunes = instante(lunes, '00:00').toISOString()
  for (const m of ms) {
    const e = estatusDe(m, o.hoy, o.a), p = ps.get(m.persona_id)!, elite = m.plan === 'elite'
    if (e.clave === 'por_vencer') await avisa(o, 'por_vencer', p, { monto: m.precio, fecha: m.pagado_hasta, automatico: e.automatico }, `por_vencer:${m.id}:${m.pagado_hasta}`)
    if (elite && e.clave === 'corriente' && !e.termina && diasEntre(o.hoy, m.pagado_hasta) <= 30) await avisa(o, 'renovacion', p, { fecha: m.pagado_hasta }, `renovacion:${m.id}:${m.pagado_hasta}`)
    if (e.clave === 'vencido') await avisa(o, 'vencido', p, { monto: m.precio }, `vencido:${m.id}:${m.pagado_hasta}`)
    if (e.clave === 'baja') await avisa(o, 'baja', p, {}, `baja:${m.id}:${m.pagado_hasta}`)
    if (m.fundador && e.entra && !e.termina && diasEntre(o.hoy, masMeses(m.desde, 12)) <= 30) await avisa(o, 'fin_fundador', p, { fecha: masMeses(m.desde, 12) }, `fin_fundador:${m.id}:${m.desde}`)
    if (m.grupo && e.entra && diasEntre(m.desde, o.hoy) >= 30 && !ms.some((y) => y.grupo === m.grupo && y.id !== m.id && estatusDe(y, o.hoy, o.a).clave !== 'baja')) await avisa(o, 'pareja_sola', p, {}, `pareja:${m.id}:${m.pagado_hasta}`)
    if (e.clave === 'pausa' && diasEntre(o.hoy, m.pausa_hasta!) <= 2) await avisa(o, 'regresa_pronto', p, { fecha: m.pausa_hasta }, `regresa:${m.id}:${m.pausa_hasta}`)
    // Martes en la noche: quien no vino lunes ni martes y no tiene lugar apartado esta semana
    if (e.entra && ((n === 2 && horaDe(o.ahora) >= '21:00') || n === 3) && !(p.ultima_visita && p.ultima_visita >= desdeLunes) && m.desde < lunes) {
      const rs = await o.t.lista('reservas', { persona_id: p.id, estado: 'apartada' })
      const viene = rs.length && (await o.t.una('clases', { id: { en: rs.map((r) => r.clase_id) }, inicia: { despues: o.ahora.toISOString() } }))
      if (!viene) await avisa(o, 'falta', p, { ultima: p.ultima_visita && fechaDe(p.ultima_visita), meta: p.meta }, `falta:${p.id}:${lunes}`)
    }
  }
  // Clases de prueba: recordatorio un día antes y el mismo día, y aviso si no llegó
  for (const r of await o.t.lista('reservas', { prueba: true, estado: 'apartada' })) {
    const p = ps.get(r.persona_id)!
    if (p.visitas > 0) continue
    const k = (await o.t.una('clases', { id: r.clase_id }))!
    const f = fechaDe(k.inicia), datos = { clase: cuando(k), inicia: k.inicia }
    if (Date.parse(k.inicia) + o.a.minutos_despues * 60e3 < o.ahora.getTime()) await avisa(o, 'prueba_no_llego', p, datos, 'no_llego:' + r.id)
    else if (f === masDias(o.hoy, 1)) await avisa(o, 'prueba_manana', p, datos, `prueba_manana:${r.id}:${k.id}`)
    else if (f === o.hoy && k.inicia > o.ahora.toISOString()) await avisa(o, 'prueba_hoy', p, datos, `prueba_hoy:${r.id}:${k.id}`)
  }
  return {}
})

/** Lo que se puede pedir desde el navegador. Todo lo demás queda dentro del servidor. */
export const acciones = {
  vitrina, miCuenta, crearCuenta, agregarHijo, alta, perfil, panel, clases, planes, apartar, cancelarReserva, leerPase, registrarVisita, deshacerVisita,
  reactivarPrueba, entregar, buscar, ficha, anotar, dia, lista, faltan, socios, numeros, horario, guardarHorario, quitarHorario, cancelarClase, equipoLista, guardarEquipo,
  inscribir, pagar, cambiarTarjeta, cobrar, pausar, reanudar, cancelarPlan, seguir,
}
export type Acciones = typeof acciones
export type { Op }
export { primerNombre }
