// Lo que la app puede hacer. Cada acción revisa quién la pide, aplica la regla y la escribe en Go High Level.
import { ETIQUETAS, VALORES, type Campo, type Valor } from '../compartido/campos.ts'
import { DIAS, diaSemana, fechaDe, horaDe, instante, masDias, masMeses, pesos, textoFecha, textoFechaAnio, textoHora, textoLargo } from '../compartido/fechas.ts'
import {
  ANTICIPACION, avance, CORAZONES, CORAZONES_KIDS, correoBien, cubre, ESPERA_MINIMA, estatusDe, faltas, garantiaDe, HITS_POR_CLASE, LLEGADA, lugares, lunesDe, metasCruzadas, PLANES, planDe, PREMIOS, primerNombre, semanas, sinAcentos, telefono,
  type Estatus, type Pagado,
} from '../compartido/reglas.ts'
import type { Carta, Clase, CodigoFallo, Cuenta, Llegada, Pago, Pagos, Panel, Permisos, Reserva } from '../compartido/tipos.ts'
import type { Almacen } from './almacen.ts'
import { FalloGhl, fichaDe, idsDe, momento, paraCampos, type CitaGhl, type ContactoGhl, type Ficha, type Ghl, type IdsCampos, type TransaccionGhl } from './ghl.ts'

/** Un mensaje que la persona puede leer tal cual. */
export class Aviso extends Error {
  codigo: CodigoFallo
  constructor(mensaje: string, codigo: CodigoFallo = 'aviso') { super(mensaje); this.codigo = codigo }
}
export interface Config { sal: string; revision?: { correo: string; codigo: string } | undefined }
export interface Quien { contacto: string | null; huella: string | null; ip: string }
export interface Entorno { ghl: Ghl; almacen: Almacen; ahora: () => Date; config: Config; anota?: (donde: string, e: unknown) => void }

interface Calendario { id: string; nombre: string; coach: string | null; cupo: number; minutos: number; kids: boolean; corre: boolean; activo: boolean }
interface Comun { ids: IdsCampos; calendarios: Calendario[]; valores: Partial<Record<Valor, string>> }
interface Cruda { id: string; cal: string; inicia: string; fecha: string; hora: string; socios: number; pruebas: number; abierta: boolean }
interface Mia { cita: string; clase: string; cal: Calendario; inicia: Date; fecha: string; hora: string; estado: 'apartada' | 'vino' | 'falto' }
/**
 * Algo que se contrató en Go High Level. «solo»: se cobra solo cada mes; un pago único, como el año de Élite, no.
 * «hasta» es el día que cubre y «visto», hasta dónde llegan los pagos que sí pasaron.
 */
interface Cobro { id: string; estado: 'activo' | 'pausado' | 'fallo' | 'terminado'; hasta: string | null; visto: string | null; plan: string | null; monto: number; creado: string; termina: boolean; solo: boolean }
interface Persona { f: Ficha; kid: boolean; citas: Mia[]; cobros: Cobro[]; suyo: Cobro | null; visto: string | null; pagado: Pagado; estatus: Estatus; plan: string | null; monto: number | null; desde: string | null; titular: Ficha | null }

const SI = 'Sí', NO = 'No'
const MIN = 60_000
const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, '0')).join('')
const texto = (x: unknown, max: number) => (typeof x === 'string' ? x.replace(/\u0000/g, '').trim().slice(0, max) : '')
export const claseId = (cal: string, inicia: Date) => `${cal}.${Math.round(inicia.getTime() / MIN).toString(36)}`
export function partesDe(clase: string) {
  const m = /^([A-Za-z0-9_-]{3,60})\.([0-9a-z]{4,8})$/.exec(clase)
  return m ? { cal: m[1]!, inicia: new Date(parseInt(m[2]!, 36) * MIN) } : null
}
/** Junta la hora del estudio con su diferencia: 2027-02-10T07:00:00-06:00 */
function conZona(d: Date) {
  const f = fechaDe(d), h = horaDe(d), dif = Math.round((Date.parse(`${f}T${h}:00Z`) - d.getTime()) / MIN), a = Math.abs(dif)
  return `${f}T${h}:00${dif < 0 ? '-' : '+'}${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`
}
const diasDe = (x: string | undefined) => { const t = sinAcentos(x ?? ''); return DIAS.flatMap((d, i) => (t.includes(sinAcentos(d)) ? [i + 1] : [])) }
const horaDeTexto = (x: string | undefined) => { const m = /^(\d{1,2}):(\d{2})\s*(am|pm)?/i.exec(x ?? ''); return m ? `${String((Number(m[1]) % 12) + (/pm/i.test(m[3] ?? '') ? 12 : 0)).padStart(2, '0')}:${m[2]}` : null }
const familiaDe = (x: string | undefined) => [...(x ?? '').matchAll(/([^,()]+)\(([\w-]+)\)/g)].map((m) => ({ nombre: m[1]!.trim(), id: m[2]! }))
const numero = (x: string | undefined) => { const n = Number(x); return Number.isFinite(n) ? n : 0 }
const mayor = (a: string | null | undefined, b: string | null | undefined) => (a && b ? (a > b ? a : b) : a || b || null)
/**
 * Los nombres que usa Go High Level para lo mismo, según con quién se cobra. Nulo: todavía no empieza.
 * Con past_due, unpaid o un nombre que no se conoce, cuentan solo los pagos que sí pasaron.
 */
function situacion(x: unknown): Cobro['estado'] | null {
  const s = String(x ?? '').toLowerCase().replace(/[\s-]+/g, '_')
  return /^(active|trial|trialing|authorized)$/.test(s) ? 'activo' : /^paused?$/.test(s) ? 'pausado' : /^(scheduled|pending)$/.test(s) ? null : /^(cancel|complete|delete|end|expire|finish|inactive|incomplete_expired|terminat)/.test(s) ? 'terminado' : 'fallo'
}
/** Los días de cobro se cuentan desde que se contrató: el primero que llega a esa fecha y el último que ya pasó. */
function siguienteCobro(creado: string, meses: number, desde: string) { let n = meses; while (masMeses(creado, n) < desde) n += meses; return masMeses(creado, n) }
function ultimoCobro(creado: string, meses: number, h: string) { let n = 0; while (masMeses(creado, n + meses) <= h) n += meses; return n ? masMeses(creado, n) : null }

export function crearServicio({ ghl, almacen, ahora, config, anota = () => {} }: Entorno) {
  const hoy = () => fechaDe(ahora())
  const huella = async (x: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(config.sal + '|' + x)))

  /** Guarda una copia unos segundos para no preguntarle lo mismo a Go High Level con cada persona. */
  async function copia<T>(llave: string, segundos: number, f: () => Promise<T>): Promise<T> {
    const x = await almacen.lee<{ v: T }>(llave)
    if (x) return x.v
    const v = await f()
    await almacen.pon(llave, { v }, segundos)
    return v
  }
  async function tope(llave: string, maximo: number, segundos: number, mensaje = 'Fueron muchos intentos. Espera un rato y vuelve a intentar.') {
    if ((await almacen.suma('tope:' + llave, segundos)) > maximo) throw new Aviso(mensaje, 'espera')
  }

  // ---------- Lo que es de todos: campos, calendarios, coaches y ajustes ----------
  const comun = () => copia<Comun>('comun', 180, async () => {
    const [campos, cals, vals] = await Promise.all([ghl.campos(), ghl.calendarios(), ghl.valores()])
    const { ids, faltan } = idsDe(campos)
    if (faltan.length) throw new Error('Faltan campos en Go High Level: ' + faltan.join(', '))
    const clases = cals.filter((c) => c.calendarType === 'class_booking')
    const coaches = new Map(await Promise.all([...new Set(clases.flatMap((c) => c.teamMembers?.[0]?.userId ?? []))].map(async (id) => {
      const u = await ghl.persona(id).catch(() => null)
      // Quien administra la cuenta suele quedar al frente del calendario sin dar la clase.
      return [id, u && u.roles?.role !== 'admin' ? primerNombre(u.firstName || u.name || '') || null : null] as const
    })))
    /** Lo que diga la descripción del calendario manda: «Coach: Raúl». */
    const dicho = (x: string | null | undefined) => /coach:\s*([\p{L} ]{2,40})/iu.exec((x ?? '').replace(/<[^>]*>/g, '\n'))?.[1]?.trim().split(/\s{2,}/)[0] || null
    const por = new Map(vals.map((v) => [sinAcentos(v.name).trim(), (v.value ?? '').trim()])), valores: Comun['valores'] = {}
    for (const [k, n] of Object.entries(VALORES) as [Valor, string][]) { const v = por.get(sinAcentos(n)); if (v) valores[k] = v }
    return {
      ids, valores,
      calendarios: clases.map((c) => ({
        id: c.id, nombre: c.name.split(/\s+[·|–-]\s+/)[0]!.trim(), coach: dicho(c.description) ?? coaches.get(c.teamMembers?.[0]?.userId ?? '') ?? null, cupo: Number(c.appointmentPerSlot ?? c.appoinmentPerSlot ?? 1) || 1,
        minutos: (c.slotDuration ?? 60) * (c.slotDurationUnit === 'hours' ? 60 : 1), kids: /kids/i.test(c.name), corre: /running|correr/i.test(c.name), activo: c.isActive !== false,
      })),
    }
  })

  // ---------- Las clases de la semana ----------
  /** Los lugares libres vienen de Go High Level y las clases llenas, de quienes ya apartaron. */
  const crudas = () => copia<Cruda[]>('clases', 20, async () => {
    const { calendarios } = await comun(), desde = instante(hoy(), '00:00'), hasta = instante(masDias(hoy(), ANTICIPACION + 1), '00:00')
    const todas = await Promise.all(calendarios.filter((c) => c.activo).map(async (c) => {
      const [libres, eventos] = await Promise.all([ghl.libres(c.id, ahora(), hasta), ghl.eventos(c.id, desde, hasta)])
      const por = new Map<string, Cruda>()
      const de = (d: Date) => { const id = claseId(c.id, d); if (!por.has(id)) por.set(id, { id, cal: c.id, inicia: d.toISOString(), fecha: fechaDe(d), hora: horaDe(d), socios: 0, pruebas: 0, abierta: false }); return por.get(id)! }
      for (const s of libres) de(momento(s)).abierta = true
      for (const e of eventos) if (ocupa(e)) { const x = de(momento(e.startTime)); if (/^prueba\b/i.test(e.title ?? '') || /^clase de prueba\b/i.test(e.notes ?? '')) x.pruebas++; else x.socios++ }
      return [...por.values()]
    }))
    return todas.flat().sort((a, b) => a.inicia.localeCompare(b.inicia) || a.cal.localeCompare(b.cal))
  })
  const estadoDe = (e: CitaGhl) => (e.appointmentStatus ?? e.status ?? '').toLowerCase()
  const ocupa = (e: CitaGhl) => !e.deleted && !['cancelled', 'canceled', 'invalid', 'noshow'].includes(estadoDe(e))
  const libresDe = (x: Cruda, cupo: number, prueba: boolean) => lugares(cupo, x.socios, x.pruebas)[prueba ? 'prueba' : 'socio']

  // ---------- Una persona ----------
  function misCitas(eventos: CitaGhl[], calendarios: Calendario[]): Mia[] {
    const por = new Map(calendarios.map((c) => [c.id, c])), vistas = new Map<string, Mia>()
    for (const e of eventos) {
      const cal = por.get(e.calendarId), s = estadoDe(e)
      if (!cal || e.deleted || ['cancelled', 'canceled', 'invalid'].includes(s)) continue
      const inicia = momento(e.startTime), clase = claseId(cal.id, inicia), estado = s === 'showed' || s === 'completed' ? 'vino' : s === 'noshow' ? 'falto' : 'apartada'
      // Si alguien quedó dos veces en la misma clase, cuenta una sola vez y gana la que dice que vino.
      if (!vistas.has(clase) || estado === 'vino') vistas.set(clase, { cita: e.id, clase, cal, inicia, fecha: fechaDe(inicia), hora: horaDe(inicia), estado })
    }
    return [...vistas.values()].sort((a, b) => a.inicia.getTime() - b.inicia.getTime())
  }
  function estadoPago(x: TransaccionGhl): Pago['estado'] {
    const s = String(x.status ?? '').toLowerCase(), monto = Number(x.amount ?? 0), devuelto = Number(x.amountRefunded ?? 0)
    // Devolver una parte no quita el mes.
    if (devuelto > 0 && devuelto < monto) return 'pagado'
    return devuelto > 0 || /^refund/.test(s) ? 'devuelto' : /^(succe|paid|complet|partial)/.test(s) ? 'pagado' : /^(fail|declin|cancel|reject|error)/.test(s) ? 'fallido' : 'pendiente'
  }
  const ultimos = new Map<string, Cobro[]>(), dudosos = new Set<string>()
  /** Lo que alguien contrató. Lo que vale es lo que sí se cobró: así funciona igual con cualquier forma de cobro conectada en Go High Level. */
  async function cobros(contacto: string): Promise<Cobro[]> {
    try {
      const r = await copia<Cobro[]>('cobros:' + contacto, 300, async () => {
        const [subs, tx] = await Promise.all([ghl.suscripciones(contacto), ghl.transacciones(contacto)]), h = hoy(), ids = new Set(subs.flatMap((s) => [s._id, s.subscriptionId ?? s._id]))
        const hechos = tx.map((t) => ({ sub: t.subscriptionId ?? null, monto: Number(t.amount ?? 0), plan: planDe(t.entitySourceName, Number(t.amount ?? 0)), estado: estadoPago(t), cuando: new Date(t.fulfilledAt || t.createdAt).getTime(), id: t._id })).sort((a, b) => a.cuando - b.cuando)
        const mensuales = subs.flatMap((s): Cobro[] => {
          let estado = situacion(s.status)
          if (!estado) return []
          const creado = fechaDe(s.createdAt), monto = Number(s.amount ?? 0), plan = planDe(s.entitySourceName, monto), meses = plan?.meses ?? 1
          const suyos = hechos.filter((x) => (x.sub && ids.has(x.sub) ? x.sub === s._id || x.sub === s.subscriptionId : plan && x.plan?.clave === plan.clave && x.monto >= plan.monto / 2 && fechaDe(new Date(x.cuando)) >= masDias(creado, -1)))
          const pago = suyos.findLast((x) => x.estado === 'pagado'), visto = pago ? siguienteCobro(creado, meses, masDias(fechaDe(new Date(pago.cuando)), 2)) : null
          if (estado === 'activo' && suyos.some((x) => x.estado === 'fallido' && x.cuando > (pago?.cuando ?? 0))) estado = 'fallo'
          const hasta = estado === 'activo' ? (visto && visto >= h ? visto : siguienteCobro(creado, meses, h)) : estado === 'terminado' ? visto : visto ?? ultimoCobro(creado, meses, h)
          return [{ id: s._id, estado, hasta, visto: visto ?? hasta, plan: plan?.nombre ?? null, monto, creado, termina: s.subscriptionSnapshot?.cancel_at_period_end === true, solo: true }]
        })
        // El plan anual es un solo pago: vale doce meses. Si se renueva antes, el año nuevo empieza cuando termina el anterior.
        const anuales: Cobro[] = []
        for (const x of hechos) {
          if (x.sub || x.plan?.meses !== 12 || x.monto < x.plan.monto / 2 || x.estado !== 'pagado') continue
          const creado = fechaDe(new Date(x.cuando)), hasta = masMeses(mayor(anuales.at(-1)?.hasta, creado)!, 12)
          anuales.push({ id: x.id, estado: hasta >= h ? 'activo' : 'terminado', hasta, visto: hasta, plan: x.plan.nombre, monto: x.monto, creado, termina: false, solo: false })
        }
        return [...mensuales, ...anuales]
      })
      ultimos.set(contacto, r); dudosos.delete(contacto)
      return r
    } catch (e) { anota('cobros', e); dudosos.add(contacto); return ultimos.get(contacto) ?? [] }
  }
  function pagadoDe(f: Ficha, cs: Cobro[]): Pick<Persona, 'suyo' | 'visto' | 'plan' | 'monto' | 'pagado'> {
    const x = f.campos, de = (e: Cobro['estado']) => cs.filter((c) => c.estado === e && c.hasta).sort((a, b) => b.hasta!.localeCompare(a.hasta!))[0]
    const c = de('activo') ?? de('pausado') ?? de('fallo') ?? de('terminado') ?? null, vive = c && c.estado !== 'terminado' ? c : null
    // Lo que el equipo escribe a mano, como un pago en efectivo, vale cuando llega más lejos que el cobro.
    const aMano = Boolean(x.pagado && (!c || x.pagado > c.hasta!))
    // Cancelar vale mientras no se contrate algo nuevo después. Si el cobro ya se quitó en Go High Level, también está cancelado.
    const nuevo = Boolean(vive && x.cancelo && (vive.creado > x.cancelo || (vive.creado === x.cancelo && cs.some((y) => y !== vive && y.creado < x.cancelo!))))
    const cancelado = Boolean(x.cancelo && !nuevo) || Boolean(vive?.termina) || Boolean(c && !vive && c.solo && !aMano)
    // Lo que se está cobrando manda sobre lo escrito en la ficha: así se nota cuando alguien cambia de plan.
    const plan = vive?.plan || planDe(x.plan)?.nombre || x.plan || c?.plan || null
    return {
      suyo: vive, visto: mayor(x.pagado, c?.visto), plan, monto: vive?.monto || null,
      pagado: { plan, hasta: mayor(x.pagado, c?.hasta), pausa: x.pausa ?? null, detenido: c?.estado === 'pausado', cancelado, fallo: c?.estado === 'fallo' && !aMano, automatico: Boolean(vive?.solo) && !cancelado },
    }
  }
  /** La mamá o el papá paga por varios. El cobro es del hijo desde cuya cuenta se abrió la página de pago, y queda escrito en su ficha. */
  async function cobroKids(f: Ficha, titular: Ficha): Promise<Cobro[]> {
    const todos = (await cobros(titular.id)).filter((c) => c.plan === 'Kids' && c.hasta).sort((a, b) => a.creado.localeCompare(b.creado)), mio = todos.find((c) => c.id === f.campos.cobro), libre = (l: Cobro[]) => l.filter((c) => c !== mio && c.estado !== 'terminado')
    if ((mio && mio.estado !== 'terminado') || !libre(todos).length) return mio ? [mio] : []
    const familia = familiaDe(titular.campos.familia), otros = (await Promise.all(familia.filter((x) => x.id !== f.id).map(async (x) => ({ id: x.id, cobro: (await ficha(x.id))?.campos.cobro ?? null, paga: await almacen.lee('paga:' + x.id) }))))
    const sueltos = libre(todos).filter((c) => !otros.some((o) => o.cobro === c.id)), abrio = Boolean(await almacen.lee('paga:' + f.id))
    // Si se pagó sin abrir la app, le toca al primero de la familia que no tenga cobro.
    const turno = familia.find((x) => (x.id === f.id ? !mio : !otros.find((o) => o.id === x.id)?.cobro))?.id === f.id && !otros.some((o) => o.paga)
    const nuevo = abrio ? sueltos.at(-1) : turno || !otros.length ? sueltos[0] : undefined
    return nuevo ? [nuevo] : mio ? [mio] : []
  }
  async function arma(f: Ficha, titular: Ficha | null, eventos: CitaGhl[]): Promise<Persona> {
    const { calendarios } = await comun(), kid = Boolean(f.campos.titular)
    const cs = !kid ? (await cobros(f.id)).filter((c) => c.plan !== 'Kids') : titular ? await cobroKids(f, titular) : []
    const x = pagadoDe(f, cs), citas = misCitas(eventos, calendarios)
    const desde = f.campos.desde ?? (x.pagado.hasta ? cs.filter((c) => c.hasta).map((c) => c.creado).sort()[0] ?? null : null)
    return { f, kid, titular, citas, cobros: cs, ...x, desde, estatus: estatusDe(x.pagado, hoy()) }
  }
  async function ficha(id: string) { const [k, { ids }] = await Promise.all([ghl.contacto(id), comun()]); return k ? fichaDe(k, ids) : null }
  /** Quién pide y para quién: uno mismo o uno de sus hijos. Nadie más. */
  async function carga(q: Quien, datos: Record<string, unknown>): Promise<Persona> {
    if (!q.contacto) throw new Aviso('Entra otra vez.', 'entra')
    const otro = typeof datos.persona === 'string' && datos.persona !== q.contacto ? datos.persona : null
    const yo = await ficha(q.contacto)
    if (!yo) { if (q.huella) await almacen.sesion.borra(q.huella); throw new Aviso('Entra otra vez.', 'entra') }
    if (!otro) return arma(yo, null, await ghl.citasDe(yo.id))
    if (!familiaDe(yo.campos.familia).some((x) => x.id === otro)) throw new Aviso('Esa cuenta no está en tu familia.', 'dato')
    const f = await ficha(otro)
    if (!f || f.campos.titular !== yo.id) throw new Aviso('Esa cuenta no está en tu familia.', 'dato')
    return arma(f, yo, await ghl.citasDe(f.id))
  }

  // ---------- Cuentas: clases, HITs, corazones y faltas ----------
  function pruebaDe(p: Persona): Panel['prueba'] {
    if (p.estatus.clave !== 'prueba' || p.citas.some((c) => c.estado === 'vino')) return 'tomada'
    if (p.citas.some((c) => c.estado === 'apartada' && c.inicia.getTime() + LLEGADA.despues * MIN > ahora().getTime())) return 'apartada'
    return p.citas.length ? 'no_llego' : 'disponible'
  }
  function cuentas(p: Persona, cerrados: string[]) {
    const vino = p.citas.filter((c) => c.estado === 'vino'), dias = vino.map((c) => c.fecha), tope = p.kid ? CORAZONES_KIDS : CORAZONES, h = hoy()
    const hits = Math.max(0, vino.length * HITS_POR_CLASE + numero(p.f.campos.extra)), inicio = [p.desde, dias[0], h].filter(Boolean).sort()[0]!
    const n = Math.min(8, Math.round((Date.parse(lunesDe(h)) - Date.parse(lunesDe(inicio))) / 6048e5) + 1), sem = semanas(dias, h, n, tope)
    const fijos = diasDe(p.f.campos.dias), arranque = [p.f.campos.diasDesde ?? p.desde ?? h, p.f.campos.pausa ?? ''].sort().at(-1)!
    const seguidas = p.estatus.entra && fijos.length ? faltas({ fijos, desde: arranque, ultima: dias.at(-1) ?? null, ayer: masDias(h, -1), cerrados }) : 0
    return { vino: vino.length, dias, hits, tope, semanas: sem, fijos, seguidas }
  }
  const cerradosDe = (c: Comun) => (c.valores.cerrados ?? '').match(/\d{4}-\d{2}-\d{2}/g) ?? []
  /** Escribe las cuentas en la ficha de Go High Level, solo si cambiaron. De ahí salen las listas y las automatizaciones. */
  async function escribe(p: Persona) {
    const c = await comun(), x = cuentas(p, cerradosDe(c)), v: Partial<Record<Campo, string | number>> = {
      hits: x.hits, clases: x.vino, corazones: x.semanas[0]!.corazones, faltas: x.seguidas, prueba: pruebaDe(p).replace('_', ' '), ...(x.dias.length ? { ultima: x.dias.at(-1)! } : {}),
      ...(p.plan ? { plan: p.plan } : {}), ...(p.visto ? { pagado: p.visto } : {}), ...(p.desde ? { desde: p.desde } : {}), ...(p.kid && p.suyo ? { cobro: p.suyo.id } : {}),
    }
    const cambio = Object.fromEntries(Object.entries(v).filter(([k, y]) => (p.f.campos[k as Campo] ?? (typeof y === 'number' ? '0' : '')) !== String(y)))
    if (Object.keys(cambio).length) await ghl.cambiaContacto(p.f.id, { customFields: paraCampos(c.ids, cambio) })
  }
  const anotando = (p: Persona) => escribe(p).catch((e) => anota('escribe', e))
  async function guarda(id: string, x: Partial<Record<Campo, string | number | null>>) { await ghl.cambiaContacto(id, { customFields: paraCampos((await comun()).ids, x) }) }
  /** Quitar y volver a poner: si ya tenía la etiqueta, Go High Level no arranca nada. */
  async function avisa(id: string, etiqueta: string) { await ghl.quitaEtiquetas(id, [etiqueta]); await ghl.ponEtiquetas(id, [etiqueta]) }
  const tarea = (p: Persona, title: string, body: string) => ghl.tarea(p.f.id, { title, body, dueDate: new Date(ahora().getTime() + 6 * 3600e3).toISOString() })

  /** Cancelar en Go High Level no deja escrita la fecha: cuenta como ayer, que es lo que ve la revisión de la madrugada. */
  const laGarantia = (p: Persona) => garantiaDe({ plan: p.plan, desde: p.desde, dias: p.citas.filter((c) => c.estado === 'vino').map((c) => c.fecha), cancelo: p.pagado.cancelado ? p.f.campos.cancelo ?? masDias(hoy(), -1) : null, hoy: hoy() })
  /** A quien canceló y cumplió su garantía se le devuelve su primer mes. El equipo recibe la tarea una sola vez, sin importar por dónde canceló ni si completó sus clases después. */
  async function devuelve(p: Persona) {
    const g = p.pagado.cancelado ? laGarantia(p) : null
    if (!g?.lista || !(await almacen.candado('garantia:' + p.f.id, 90 * 86400))) return
    await tarea(p, `Devolver su primer mes a ${p.f.nombre}`, `Canceló y cumplió su garantía: vino ${g.van} veces en sus primeras cuatro semanas. Devuélvele ${pesos(p.monto ?? planDe(p.plan)!.monto)}.`)
  }

  // ---------- Lo que ve la app ----------
  const reserva = (m: Mia): Reserva => ({ cita: m.cita, clase: m.clase, inicia: m.inicia.toISOString(), fecha: m.fecha, hora: m.hora, nombre: m.cal.nombre, coach: m.cal.coach })
  const porVenir = (p: Persona) => p.citas.filter((c) => c.estado === 'apartada' && c.inicia.getTime() + LLEGADA.despues * MIN > ahora().getTime())
  const permisosDe = (f: Ficha): Permisos => ({ palabras: f.campos.palabras === SI, mandar: f.campos.mandar === SI, llamadas: f.campos.llamadas === SI, fotos: f.campos.fotos === SI })
  const coachDe = (f: Ficha) => (f.coachId ? copia<string | null>('coach:' + f.coachId, 3600, async () => { const u = await ghl.persona(f.coachId!).catch(() => null); return u ? primerNombre(u.firstName || u.name || '') || null : null }) : null)
  async function panelDe(p: Persona): Promise<Panel> {
    const c = await comun(), x = cuentas(p, cerradosDe(c)), t = ahora().getTime(), f = p.f, entregados = sinAcentos(f.campos.entregados ?? ''), venir = porVenir(p), a = avance(x.hits), h = hoy()
    const [coach, cola] = await Promise.all([coachDe(f), almacen.espera.de(f.id)])
    const plan = p.plan ? PLANES.find((y) => y.nombre === p.plan) : null, hayCarta = Boolean(f.campos.carta || f.archivos.length)
    const llegar = venir.find((m) => t >= m.inicia.getTime() - LLEGADA.antes * MIN)
    return {
      persona: { id: f.id, nombre: f.nombre, correo: f.correo, whatsapp: f.whatsapp, kid: p.kid, meta: f.campos.meta ?? null, freno: f.campos.freno ?? null, talla: f.campos.talla ?? null, dias: x.fijos, hora: horaDeTexto(f.campos.hora), coach, desde: p.desde },
      estatus: p.estatus, plan: p.plan ? { nombre: p.plan, precio: p.monto || plan ? `${pesos(p.monto ?? plan!.monto)} ${plan?.meses === 12 ? 'al año' : 'al mes'}` : null } : null, prueba: pruebaDe(p),
      reservas: venir.map(reserva), espera: cola.flatMap((e) => { const y = partesDe(e.clase), cal = y && c.calendarios.find((z) => z.id === y.cal); return y && cal ? [{ clase: e.clase, fecha: fechaDe(y.inicia), hora: horaDe(y.inicia), nombre: cal.nombre }] : [] }),
      llegar: llegar ? reserva(llegar) : null, hits: { ...a, clases: x.vino }, semanas: x.semanas, tope: x.tope, vinoHoy: x.dias.includes(h),
      premios: PREMIOS.map((y) => ({ cosa: y.cosa, hits: y.hits, nombre: y.nombre, estado: x.hits < y.hits ? 'falta' : entregados.includes(sinAcentos(y.nombre)) ? 'entregado' : 'recoger' })),
      carta: { hay: hayCarta, fecha: f.campos.cartaFecha ?? null, hojas: f.archivos.filter((y) => !esVoz(y.tipo, y.nombre)).length, voz: f.archivos.some((y) => esVoz(y.tipo, y.nombre)), abre: c.valores.abre?.slice(0, 10) ?? null, abierta: hayCarta && Boolean(c.valores.abre) && h >= c.valores.abre!.slice(0, 10) && (f.campos.cartaFecha ?? h) < c.valores.abre!.slice(0, 10) },
      permisos: permisosDe(f), garantia: laGarantia(p),
    }
  }
  const esVoz = (tipo: string, nombre: string) => /audio|mp4|mpeg/.test(tipo) || /\.(mp4|m4a|mpeg|mp3)$/i.test(nombre)

  // ---------- Apartar ----------
  /** ¿Puede apartar? Si no, dice por qué. */
  function revisa(p: Persona): 'prueba' | 'socio' {
    const e = p.estatus, n = primerNombre(p.f.nombre)
    if (e.entra) return 'socio'
    if (e.clave === 'prueba') {
      const x = pruebaDe(p)
      if (x === 'disponible') return 'prueba'
      if (x === 'apartada') throw new Aviso('Ya tienes tu clase de prueba apartada. Si quieres otro día, primero cancela esa.')
      if (x === 'no_llego') throw new Aviso('Tu clase de prueba ya pasó. Escríbenos y te damos otro día.')
      throw new Aviso(p.kid ? `${n} ya tomó su clase de prueba. Elige su plan para seguir.` : 'Ya tomaste tu clase de prueba. Elige tu plan para seguir.', 'pago')
    }
    if (e.clave === 'pausa') throw new Aviso(e.pausa ? `Tu pausa termina el ${textoFecha(e.pausa)}. Si quieres regresar antes, escríbenos.` : 'Tu plan está en pausa. Escríbenos cuando quieras regresar.')
    if (e.clave === 'baja') throw new Aviso(p.kid ? `Activa el plan de ${n} para apartar. Sus HITs siguen aquí.` : 'Activa tu plan para apartar. Tus HITs te esperan.', 'pago')
    throw new Aviso(e.fallo ? `Tu pago del ${textoFecha(e.proximo!)} no pasó. Arréglalo y aparta tu lugar.` : `Tu plan terminó el ${textoFecha(e.proximo!)}. Págalo y aparta tu lugar.`, 'pago')
  }
  /** Quien ya canceló aparta hasta su último día. */
  function alcanza(p: Persona, inicia: Date) { if (!cubre(p.estatus, fechaDe(inicia))) throw new Aviso(`Tu plan termina el ${textoFecha(p.estatus.termina!)}. Esa clase es después.`, 'dato') }
  async function busca(p: Persona, clase: unknown) {
    const y = typeof clase === 'string' ? partesDe(clase) : null, c = await comun(), cal = y && c.calendarios.find((x) => x.id === y.cal && x.activo)
    if (!y || !cal || cal.kids !== p.kid) throw new Aviso('Esa clase ya no está. Actualiza la lista.', 'dato')
    if (y.inicia.getTime() <= ahora().getTime()) throw new Aviso('Esa clase ya empezó.', 'dato')
    if (fechaDe(y.inicia) > masDias(hoy(), ANTICIPACION)) throw new Aviso('Todavía no se puede apartar esa clase.', 'dato')
    return { cal, inicia: y.inicia, id: claseId(cal.id, y.inicia) }
  }
  const titulo = (p: Persona, prueba: boolean) => (prueba ? 'Prueba: ' : '') + (p.f.nombre || 'Sin nombre')
  async function ponCita(p: Persona, x: { cal: Calendario; inicia: Date }, prueba: boolean, ya = false) {
    const r = await ghl.creaCita({
      calendarId: x.cal.id, contactId: p.f.id, startTime: conZona(x.inicia), endTime: conZona(new Date(x.inicia.getTime() + x.cal.minutos * MIN)), title: titulo(p, prueba), appointmentStatus: ya ? 'showed' : 'confirmed',
      ...(ya ? { ignoreDateRange: true, ignoreFreeSlotValidation: true } : {}),
    })
    await almacen.borra('clases')
    const m: Mia = { cita: r.id, clase: claseId(x.cal.id, x.inicia), cal: x.cal, inicia: x.inicia, fecha: fechaDe(x.inicia), hora: horaDe(x.inicia), estado: ya ? 'vino' : 'apartada' }
    p.citas = [...p.citas.filter((c) => c.clase !== m.clase), m].sort((a, b) => a.inicia.getTime() - b.inicia.getTime())
    return m
  }
  const seAcabo = (e: unknown) => e instanceof FalloGhl && [400, 409, 422].includes(e.estado)
  /** Que dos toques seguidos no aparten dos veces. */
  async function solo<T>(q: Quien, d: Record<string, unknown>, f: () => Promise<T>): Promise<T> {
    const k = 'uno:' + (typeof d.persona === 'string' ? d.persona.slice(0, 40) : q.contacto)
    for (let i = 0; !(await almacen.candado(k, 25)); i++) { if (i > 20) throw new Aviso('Espera un momento y vuelve a intentar.', 'espera'); await new Promise((s) => setTimeout(s, 150)) }
    try { return await f() } finally { await almacen.borra(k) }
  }
  async function apartaUna(p: Persona, clase: unknown): Promise<Mia> {
    const tipo = revisa(p), x = await busca(p, clase)
    if (p.citas.some((c) => c.clase === x.id && c.estado === 'apartada')) throw new Aviso('Ya tienes lugar en esa clase.')
    if (tipo === 'prueba' && x.cal.corre) throw new Aviso('Tu clase de prueba es de UBKN 12. Elige otra.', 'dato')
    alcanza(p, x.inicia)
    const y = (await crudas()).find((c) => c.id === x.id)
    if (!y?.abierta || libresDe(y, x.cal.cupo, tipo === 'prueba') < 1) throw new Aviso('Esa clase se acaba de llenar.', 'llena')
    try { return await ponCita(p, x, tipo === 'prueba') } catch (e) { if (!seAcabo(e)) throw e; anota('aparta', e); await almacen.borra('clases'); throw new Aviso('Esa clase se acaba de llenar.', 'llena') }
  }
  /** Le da el lugar libre a quien lo pidió primero. */
  async function reparte(clase: string) {
    const y = partesDe(clase)
    if (!y || y.inicia.getTime() - ahora().getTime() < ESPERA_MINIMA * MIN || !(await almacen.candado('reparte:' + clase, 60))) return
    try {
      const cola = await almacen.espera.enClase(clase)
      if (!cola.length) return
      await almacen.borra('clases')
      const c = await comun(), cal = c.calendarios.find((x) => x.id === y.cal), x = (await crudas()).find((z) => z.id === clase)
      let libres = cal && x?.abierta ? libresDe(x, cal.cupo, false) : 0
      for (const e of cola) {
        if (libres < 1) return
        const f = await ficha(e.contacto), t = f?.campos.titular ? await ficha(f.campos.titular) : null, p = f && (await arma(f, t, await ghl.citasDe(f.id)))
        if (!p?.estatus.entra || !cubre(p.estatus, fechaDe(y.inicia)) || p.citas.some((z) => z.clase === clase)) { await almacen.espera.quita(e.contacto, clase); continue }
        try { await ponCita(p, { cal: cal!, inicia: y.inicia }, false) } catch (err) { if (seAcabo(err)) return; throw err }
        await almacen.espera.quita(e.contacto, clase)
        libres--
        await avisa((t ?? f!).id, ETIQUETAS.libre)
      }
    } finally { await almacen.borra('reparte:' + clase) }
  }
  const reparteLuego = (clase: string) => reparte(clase).catch((e) => anota('reparte', e))
  /** Suelta las clases que su plan ya no cubre, apartadas o en lista de espera, y le da esos lugares a quien sigue. */
  async function suelta(p: Persona) {
    const fuera = p.citas.filter((m) => m.estado === 'apartada' && m.inicia.getTime() > ahora().getTime() && !cubre(p.estatus, m.fecha))
    for (const e of await almacen.espera.de(p.f.id)) { const y = partesDe(e.clase); if (y && !cubre(p.estatus, fechaDe(y.inicia))) await almacen.espera.quita(p.f.id, e.clase) }
    for (const m of fuera) await ghl.estadoCita(m.cita, 'cancelled')
    if (!fuera.length) return
    p.citas = p.citas.filter((m) => !fuera.includes(m))
    await almacen.borra('clases')
    for (const m of fuera) await reparteLuego(m.clase)
  }
  /** Lo que el equipo tiene que arreglar en Go High Level para que a nadie se le cobre de más. */
  async function revisaCobros(p: Persona) {
    const c = p.f.campos.cancelo, vivos = p.cobros.filter((x) => x.estado !== 'terminado' && !x.termina), n = p.f.nombre
    const sigue = c && c < hoy() ? vivos.filter((x) => x.solo && x.creado <= c && (x !== p.suyo || p.pagado.cancelado)) : []
    if (sigue.length) { if (await almacen.candado('sigue:' + p.f.id, 20 * 3600)) await tarea(p, `Sigue activo el cobro de ${n}`, `Canceló el ${textoLargo(c!)} y su cobro de ${pesos(sigue[0]!.monto)} sigue activo. Quítalo hoy para que no se le vuelva a cobrar.`) }
    else if (!p.kid && vivos.length > 1 && vivos.some((x) => x.solo) && (await almacen.candado('dos:' + vivos.map((x) => x.id).sort().join(), 90 * 86400))) await tarea(p, `${n} tiene dos cobros activos`, `${vivos.map((x) => `${x.plan ?? 'Plan'}, ${pesos(x.monto)}`).join('\n')}\nPregúntale si uno sobra. Si cambió de plan, quita el anterior.`)
  }

  // ---------- Entrar ----------
  const limpio = (x: unknown) => { const c = texto(x, 200).toLowerCase(); if (!correoBien(c)) throw new Aviso('Revisa tu correo.', 'dato'); return c }
  const esRevision = (c: string) => Boolean(config.revision && c === config.revision.correo.toLowerCase())
  async function contactoDe(correo: string): Promise<ContactoGhl> {
    const hay = await ghl.repetido({ email: correo })
    if (hay) return hay
    try { return await ghl.creaContacto({ email: correo, source: 'App', tags: [ETIQUETAS.nueva] }) }
    catch (e) { if (e instanceof FalloGhl && [400, 422].includes(e.estado)) { anota('crea', e); throw new Aviso('Revisa tu correo.', 'dato') } throw e }
  }
  function seis() { const x = new Uint32Array(1); do crypto.getRandomValues(x); while (x[0]! >= 4_294_000_000); return String(x[0]! % 1_000_000).padStart(6, '0') }
  function llave() { return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '') }

  const acciones = {
    async pideCodigo(q: Quien, d: Record<string, unknown>): Promise<{ listo: true }> {
      const correo = limpio(d.correo), h = await huella(correo)
      await tope('ip:' + q.ip, 30, 3600)
      if (esRevision(correo)) return { listo: true }
      if (!(await almacen.candado('pausa:' + h, 30))) throw new Aviso('Espera medio minuto antes de pedir otro código.', 'espera')
      await tope('codigos:' + h, 6, 3600, 'Ya te mandamos varios códigos. Revisa tu correo o espera una hora.')
      const k = await contactoDe(correo), codigo = seis()
      await almacen.pon('codigo:' + h, { contacto: k.id, codigo: await huella(codigo + correo) }, 900)
      await almacen.borra('intentos:' + h)
      try { await ghl.correo(k.id, correo, `Tu código es ${codigo}`, correoCodigo(codigo)) }
      catch (e) { if (e instanceof FalloGhl && [400, 403, 422].includes(e.estado)) { anota('correo', e); throw new Aviso('No pudimos mandarte el código a ese correo. Prueba con otro.', 'dato') } throw e }
      return { listo: true }
    },
    async entra(q: Quien, d: Record<string, unknown>): Promise<{ token: string }> {
      const correo = limpio(d.correo), codigo = texto(d.codigo, 12).replace(/\D/g, ''), h = await huella(correo)
      await tope('entra:' + q.ip, 60, 3600)
      await tope('prueba:' + h, 20, 3600)
      let contacto: string
      if (esRevision(correo)) {
        if ((await huella(codigo)) !== (await huella(config.revision!.codigo))) throw new Aviso('Ese código no es. Revísalo.', 'dato')
        contacto = (await contactoDe(correo)).id
      } else {
        const x = await almacen.lee<{ contacto: string; codigo: string }>('codigo:' + h)
        if (!x) throw new Aviso('Ese código ya no sirve. Pide otro.', 'dato')
        if ((await almacen.suma('intentos:' + h, 900)) > 5) { await almacen.borra('codigo:' + h); throw new Aviso('Fueron muchos intentos. Pide otro código.', 'dato') }
        if (x.codigo !== (await huella(codigo + correo))) throw new Aviso('Ese código no es. Revísalo.', 'dato')
        await almacen.borra('codigo:' + h)
        contacto = x.contacto
      }
      const token = llave()
      await almacen.sesion.crea(await huella(token), contacto)
      return { token }
    },
    async sal(q: Quien): Promise<null> { if (q.huella) await almacen.sesion.borra(q.huella); return null },

    async cuenta(q: Quien): Promise<Cuenta> {
      if (!q.contacto) throw new Aviso('Entra otra vez.', 'entra')
      const [f, { valores: v }] = await Promise.all([ficha(q.contacto), comun()])
      if (!f) { if (q.huella) await almacen.sesion.borra(q.huella); throw new Aviso('Entra otra vez.', 'entra') }
      return {
        id: f.id, correo: f.correo ?? '', completa: Boolean(f.nombre && f.whatsapp && f.campos.privacidad), personas: [{ id: f.id, nombre: f.nombre, kid: false }, ...familiaDe(f.campos.familia).map((x) => ({ ...x, kid: true }))],
        ajustes: { whatsapp: (v.whatsapp && telefono(v.whatsapp)) || null, tienda: liga(v.tienda), sitio: liga(v.sitio) },
      }
    },
    /** Termina la cuenta. Si esa persona ya había escrito por WhatsApp, se queda con la ficha que ya tenía. */
    async perfil(q: Quien, d: Record<string, unknown>): Promise<null> {
      if (!q.contacto) throw new Aviso('Entra otra vez.', 'entra')
      const f = await ficha(q.contacto), { ids } = await comun(), nombre = texto(d.nombre, 80).replace(/\s+/g, ' '), tel = telefono(texto(d.whatsapp, 30))
      if (!f) throw new Aviso('Entra otra vez.', 'entra')
      if (nombre.length < 2) throw new Aviso('Escribe tu nombre.', 'dato')
      if (!tel) throw new Aviso('Revisa tu WhatsApp. Son diez números.', 'dato')
      if (d.privacidad !== true) throw new Aviso('Falta aceptar el aviso de privacidad.', 'dato')
      await tope('perfil:' + f.id, 20, 3600)
      let id = f.id
      if (tel !== f.whatsapp) {
        const otro = await ghl.repetido({ number: tel })
        if (otro && otro.id !== f.id) {
          const g = fichaDe(otro, ids), recien = f.etiquetas.includes(ETIQUETAS.nueva) && !f.whatsapp && !f.nombre
          if (!recien || g.correo || g.campos.desde || g.campos.pagado || g.campos.carta || g.campos.familia) throw new Aviso('Ese WhatsApp ya tiene cuenta. Entra con el correo que diste o escríbenos.', 'dato')
          await ghl.borraContacto(f.id)
          await ghl.cambiaContacto(g.id, { email: f.correo })
          await almacen.sesion.mueve(f.id, g.id)
          id = g.id
        }
      }
      const n = primerNombre(nombre)
      await ghl.cambiaContacto(id, { firstName: n, lastName: nombre.slice(n.length).trim() || null, phone: tel, customFields: paraCampos(ids, { privacidad: hoy(), ...(texto(d.meta, 80) ? { meta: texto(d.meta, 80) } : {}), ...(texto(d.freno, 80) ? { freno: texto(d.freno, 80) } : {}) }) })
      await ghl.quitaEtiquetas(id, [ETIQUETAS.nueva])
      await ghl.ponEtiquetas(id, [ETIQUETAS.cuenta])
      return null
    },
    async panel(q: Quien, d: Record<string, unknown>): Promise<Panel> { const p = await carga(q, d); const r = await panelDe(p); await anotando(p); return r },

    async clases(q: Quien, d: Record<string, unknown>): Promise<Clase[]> {
      const p = await carga(q, d), c = await comun(), prueba = p.estatus.clave === 'prueba', t = ahora().getTime(), cola = new Set((await almacen.espera.de(p.f.id)).map((x) => x.clase)), por = new Map(c.calendarios.map((x) => [x.id, x]))
      const mias = new Map(p.citas.filter((x) => x.estado === 'apartada').map((x) => [x.clase, x.cita]))
      return (await crudas()).flatMap((x): Clase[] => {
        const cal = por.get(x.cal), cita = mias.get(x.id) ?? null
        if (!cal || Date.parse(x.inicia) <= t || (cal.kids !== p.kid && !cita) || (prueba && cal.corre && !cita)) return []
        if (!cita && p.estatus.entra && !cubre(p.estatus, x.fecha)) return []
        const n = libresDe(x, cal.cupo, prueba), llena = x.socios + x.pruebas >= cal.cupo
        // Sin lugar libre en Go High Level y con lugares de sobra: el estudio cerró esa clase.
        if (!x.abierta && !llena && !cita) return []
        return [{ id: x.id, inicia: x.inicia, fecha: x.fecha, hora: x.hora, nombre: cal.nombre, coach: cal.coach, corre: cal.corre, libres: cal.cupo >= 100 ? null : n, estado: n > 0 && x.abierta ? 'abierta' : 'llena', mia: cita ? 'apartada' : cola.has(x.id) ? 'espera' : null, cita }]
      })
    },
    async aparta(q: Quien, d: Record<string, unknown>): Promise<Reserva> {
      await tope('aparta:' + q.contacto, 60, 3600)
      return solo(q, d, async () => { const p = await carga(q, d), m = await apartaUna(p, d.clase); await almacen.espera.quita(p.f.id, m.clase); await anotando(p); return reserva(m) })
    },
    async cancela(q: Quien, d: Record<string, unknown>): Promise<null> {
      const p = await carga(q, d), m = p.citas.find((c) => c.cita === d.cita && c.estado === 'apartada')
      if (!m) return null // ya estaba cancelada
      if (m.inicia.getTime() <= ahora().getTime()) throw new Aviso('Esa clase ya empezó.', 'dato')
      await ghl.estadoCita(m.cita, 'cancelled')
      p.citas = p.citas.filter((c) => c !== m)
      await almacen.borra('clases')
      await anotando(p)
      await reparteLuego(m.clase)
      return null
    },
    async espera(q: Quien, d: Record<string, unknown>): Promise<null> {
      const p = await carga(q, d)
      if (revisa(p) === 'prueba') throw new Aviso('Para tu clase de prueba, elige una clase con lugar.', 'dato')
      const x = await busca(p, d.clase)
      if (p.citas.some((c) => c.clase === x.id && c.estado === 'apartada')) throw new Aviso('Ya tienes lugar en esa clase.')
      alcanza(p, x.inicia)
      if (x.inicia.getTime() - ahora().getTime() < ESPERA_MINIMA * MIN) throw new Aviso('Falta muy poco para esa clase. Escríbenos y vemos si hay lugar.')
      if ((await almacen.espera.de(p.f.id)).length >= 10) throw new Aviso('Ya estás en diez listas de espera.')
      await almacen.espera.pon({ contacto: p.f.id, clase: x.id, inicia: x.inicia.toISOString() })
      await reparteLuego(x.id)
      return null
    },
    async dejaEspera(q: Quien, d: Record<string, unknown>): Promise<null> { const p = await carga(q, d); await almacen.espera.quita(p.f.id, texto(d.clase, 80) || undefined); return null },

    /** Sus días fijos. Con «aparta», también aparta esos días de la semana que viene. */
    async dias(q: Quien, d: Record<string, unknown>): Promise<{ apartadas: Reserva[]; llenas: Clase[] }> {
      const p = await carga(q, d), dias = [...new Set(Array.isArray(d.dias) ? d.dias.map(Number) : [])].filter((n) => Number.isInteger(n) && n >= 1 && n <= 6).sort(), hora = typeof d.hora === 'string' && /^\d{2}:\d{2}$/.test(d.hora) ? d.hora : null
      if (d.dias !== undefined) {
        if (dias.length < 2) throw new Aviso('Elige por lo menos dos días.', 'dato')
        if (!hora) throw new Aviso('Elige tu hora.', 'dato')
        if (dias.join() !== diasDe(p.f.campos.dias).join() || hora !== horaDeTexto(p.f.campos.hora)) {
          const x = { dias: dias.map((n) => DIAS[n - 1]!).join(', '), hora: textoHora(hora), diasDesde: hoy() }
          await guarda(p.f.id, x)
          Object.assign(p.f.campos, x)
        }
      }
      const r = { apartadas: [] as Reserva[], llenas: [] as Clase[] }, fijos = diasDe(p.f.campos.dias), h = horaDeTexto(p.f.campos.hora)
      if (d.aparta !== true || !fijos.length || !h) return r
      if (revisa(p) === 'prueba') throw new Aviso('Primero toma tu clase de prueba.')
      return solo(q, d, async () => {
        p.citas = misCitas(await ghl.citasDe(p.f.id), (await comun()).calendarios)
        const c = await comun(), por = new Map(c.calendarios.map((x) => [x.id, x]))
        const suyas = (await crudas()).filter((x) => { const cal = por.get(x.cal)!; return fijos.includes(diaSemana(x.fecha)) && cal.kids === p.kid && !cal.corre && cubre(p.estatus, x.fecha) })
        for (const x of suyas) {
          // Si ese día hay una sola clase, como el sábado, es esa aunque su hora sea otra.
          const cal = por.get(x.cal)!, suya = x.hora === h || (new Set(suyas.filter((y) => y.fecha === x.fecha).map((y) => y.hora)).size === 1 && diaSemana(x.fecha) === 6)
          if (!suya || Date.parse(x.inicia) <= ahora().getTime() || p.citas.some((y) => y.fecha === x.fecha && y.hora === x.hora)) continue
          try { r.apartadas.push(reserva(await apartaUna(p, x.id))) }
          catch (e) { if (e instanceof Aviso && e.codigo === 'llena') r.llenas.push({ id: x.id, inicia: x.inicia, fecha: x.fecha, hora: x.hora, nombre: cal.nombre, coach: cal.coach, corre: cal.corre, libres: 0, estado: 'llena', mia: null, cita: null }); else throw e }
        }
        await anotando(p)
        return r
      })
    },

    /** Escaneó el código de la entrada: se marca que vino y se cuentan sus HITs. */
    async llegue(q: Quien, d: Record<string, unknown>): Promise<Llegada> {
      const c = await comun(), dado = texto(d.codigo, 300).replace(/^.*[=:/]/, ''), codigo = c.valores.codigo
      await tope('llegue:' + q.contacto, 40, 3600)
      if (!codigo) throw new Aviso('Falta poner el código de la entrada. Avisa en recepción.')
      if (sinAcentos(dado).replace(/\s/g, '') !== sinAcentos(codigo).replace(/\s/g, '')) throw new Aviso('Ese no es el código de la entrada. Está en la recepción.', 'dato')
      return solo(q, d, async () => {
        const p = await carga(q, d), t = ahora().getTime(), cabe = (i: Date) => t >= i.getTime() - LLEGADA.antes * MIN && t <= i.getTime() + LLEGADA.despues * MIN, antes = cuentas(p, [])
        const mia = p.citas.filter((m) => cabe(m.inicia)), ya = mia.find((m) => m.estado === 'vino')
        let m = ya ?? mia[0]
        if (!ya && m) { await ghl.estadoCita(m.cita, 'showed'); m.estado = 'vino' }
        if (!m) {
          const tipo = revisa(p), por = new Map(c.calendarios.map((x) => [x.id, x]))
          const x = (await crudas()).filter((y) => { const k = por.get(y.cal)!; return cabe(new Date(y.inicia)) && k.kids === p.kid && !(tipo === 'prueba' && k.corre) }).sort((a, b) => Math.abs(Date.parse(a.inicia) - t) - Math.abs(Date.parse(b.inicia) - t))
          if (!x.length) throw new Aviso(p.citas.some((y) => y.estado === 'apartada') ? 'Puedes registrar tu llegada desde cuarenta minutos antes de tu clase.' : 'A esta hora no hay clase. Aparta tu lugar para la siguiente.')
          const y = x.find((z) => z.socios + z.pruebas < por.get(z.cal)!.cupo)
          if (!y) throw new Aviso('Esta clase está llena. Aparta tu lugar para la siguiente.', 'llena')
          m = await ponCita(p, { cal: por.get(y.cal)!, inicia: new Date(y.inicia) }, tipo === 'prueba', true)
        }
        const x = cuentas(p, []), premio = metasCruzadas(antes.hits, x.hits)[0] ?? null
        if (premio) await Promise.all([
          tarea(p, `Entregar: ${premio.nombre}`, `${p.f.nombre} llegó a ${x.hits} HITs.${p.f.campos.talla ? ` Talla ${p.f.campos.talla}.` : ''} Cuando se entregue, escríbelo en su ficha, en «App Premios entregados».`),
          avisa((p.titular ?? p.f).id, ETIQUETAS.premio),
        ]).catch((e) => anota('premio', e))
        await anotando(p)
        return { ya: Boolean(ya), antes: ya ? x.hits : antes.hits, despues: x.hits, corazones: x.semanas[0]!.corazones, tope: x.tope, premio: premio ? { cosa: premio.cosa, nombre: premio.nombre } : null, clase: `${m.cal.nombre}, ${textoHora(m.hora)}` }
      })
    },

    // ---------- La carta ----------
    async carta(q: Quien, d: Record<string, unknown>): Promise<Carta> {
      const { f } = await carga(q, d)
      return { texto: f.campos.carta ?? '', respuesta: f.campos.respuesta ?? '', fecha: f.campos.cartaFecha ?? null, archivos: f.archivos.map((x, n) => ({ n, tipo: esVoz(x.tipo, x.nombre) ? 'voz' : 'foto' })), permisos: permisosDe(f) }
    },
    async guardaCarta(q: Quien, d: Record<string, unknown>): Promise<null> {
      const { f, titular } = await carga(q, d), carta = texto(d.texto, 8000), respuesta = texto(d.respuesta, 8000)
      if (!carta && !f.archivos.length) throw new Aviso('Tu carta está vacía.', 'dato')
      await tope('carta:' + f.id, 60, 3600)
      const nueva = !f.campos.carta && !f.campos.cartaFecha
      await guarda(f.id, { carta, respuesta, cartaFecha: nueva ? hoy() : f.campos.cartaFecha ?? hoy(), palabras: d.palabras === true ? SI : NO, mandar: d.mandar === true ? SI : NO })
      if (nueva) await avisa((titular ?? f).id, ETIQUETAS.carta)
      return null
    },
    /** Antes de escribir la siguiente, la carta anterior se queda como nota en su ficha. Así ninguna se pierde. */
    async otraCarta(q: Quien, d: Record<string, unknown>): Promise<null> {
      const { f } = await carga(q, d), x = f.campos
      if (!x.carta && !f.archivos.length) return null
      await ghl.nota(f.id, [`Carta del ${x.cartaFecha ? textoFechaAnio(x.cartaFecha) : 'año pasado'}`, x.carta, x.respuesta && `Lo que me contesta:\n${x.respuesta}`, f.archivos.length && `Hojas y voz:\n${f.archivos.map((y) => y.url).join('\n')}`].filter(Boolean).join('\n\n'))
      await guarda(f.id, { carta: null, respuesta: null, archivo: null, frase: null, cartaFecha: null })
      return null
    },
    async quitaArchivos(q: Quien, d: Record<string, unknown>): Promise<null> { const { f } = await carga(q, d); await guarda(f.id, { archivo: null }); return null },
    async permisos(q: Quien, d: Record<string, unknown>): Promise<null> {
      const { f } = await carga(q, d), x: Partial<Record<Campo, string>> = {}
      for (const k of ['palabras', 'mandar', 'llamadas', 'fotos'] as const) if (typeof d[k] === 'boolean') x[k] = d[k] ? SI : NO
      if (Object.keys(x).length) await guarda(f.id, x)
      return null
    },

    // ---------- Pagos ----------
    async pagos(q: Quien, d: Record<string, unknown>): Promise<Pagos> {
      if (d.fresco === true && q.contacto && (await almacen.candado('fresco:' + q.contacto, 8))) await almacen.borra('cobros:' + q.contacto)
      const p = await carga(q, d), c = await comun(), v = c.valores, paga = p.titular ?? p.f, h = hoy()
      // Va a pagar. Se recuerda para quién, porque el cobro de un hijo llega a nombre de su mamá o su papá.
      if (typeof d.abre === 'string') await almacen.pon('paga:' + p.f.id, true, 3 * 86400)
      const tx = await ghl.transacciones(paga.id).catch((e) => { anota('transacciones', e); return [] })
      const hechos = tx.map((x): Pago => {
        const t = x.paymentMethod?.card, monto = Number(x.amount ?? 0)
        return { fecha: fechaDe(x.fulfilledAt || x.createdAt), monto, concepto: x.entitySourceName ?? planDe(null, monto)?.nombre ?? 'Pago', estado: estadoPago(x), forma: t?.last4 ? `${(t.brand ?? 'Tarjeta').replace(/^./, (y) => y.toUpperCase())} ${t.last4}` : null }
      }).filter((x) => x.estado !== 'pendiente' || x.fecha > masDias(h, -7)).sort((a, b) => b.fecha.localeCompare(a.fecha))
      const fin = (v.fundadorHasta ?? '2027-01-31').slice(0, 10), total = numero(v.fundadorLugares)
      const quedan = !p.kid && h <= fin && total ? Math.max(0, total - (await copia('fundadores', 600, async () => (await ghl.busca([{ field: `customFields.${c.ids.plan}`, operator: 'eq', value: 'Fundador' }], 1)).total ?? 0).catch((e) => { anota('fundadores', e); return 0 }))) : null
      const fundador = h <= fin && quedan !== 0
      return {
        planes: PLANES.filter((x) => !x.invitacion && x.kids === p.kid && !(x.clave === 'fundador' && !fundador) && !(x.clave === 'comercial' && fundador)).map((x) => ({ ...x, precio: v[`precio_${x.clave}` as Valor] ?? x.precio, liga: conDatos(liga(v[`liga_${x.clave}` as Valor]), paga), quedan: x.clave === 'fundador' ? quedan : null })),
        hechos, tarjeta: hechos.find((x) => x.estado === 'pagado' && x.forma)?.forma ?? null, cambiar: liga(v.tarjeta),
      }
    },
    /** Lo que resuelve una persona del equipo: otro horario, una pausa, platicar o cancelar. */
    async pide(q: Quien, d: Record<string, unknown>): Promise<{ hasta: string | null; activo: boolean }> {
      const p = await carga(q, d), que = texto(d.que, 20), detalle = texto(d.detalle, 600), n = p.f.nombre, a = (p.titular ?? p.f).id, h = hoy()
      // Quien se arrepiente de cancelar puede llegar cuando el equipo ya quitó su cobro.
      const activo = !pagadoDe({ ...p.f, campos: { ...p.f.campos, cancelo: undefined } }, p.cobros).pagado.cancelado
      await tope('pide:' + p.f.id, 12, 3600)
      const pasos: Record<string, [string, string, string]> = {
        horario: [ETIQUETAS.horario, `${n} pide otro horario`, detalle], pausa: [ETIQUETAS.pausa, `${n} pide una pausa de un mes`, `${detalle}\n${p.pagado.automatico ? 'Para darla, pausa su cobro y pon' : `Para darla, recorre un mes «App Pagado hasta» y pon`} la fecha en que regresa en «App Pausa hasta».`],
        platicar: [ETIQUETAS.platicar, `${n} quiere platicar`, detalle], sigue: [ETIQUETAS.platicar, `${n} ya no cancela`, `${activo ? 'Revisa que su cobro siga activo.' : 'Su cobro ya se había quitado. Mándale su liga, sin inscripción.'}${p.pagado.cancelado && laGarantia(p)?.lista ? ' Ya no le devuelvas su primer mes.' : ''}`],
        cancelar: [ETIQUETAS.cancelar, `Cancelar hoy el cobro de ${n}`, `${detalle}\nCanceló desde la app el ${textoLargo(h)}. ${p.pagado.hasta && p.pagado.hasta >= h ? `Entrena hasta el ${textoFecha(p.pagado.hasta)}.` : 'Su plan termina hoy.'}`],
      }
      const x = Object.hasOwn(pasos, que) ? pasos[que]! : null
      if (!x) throw new Aviso('Eso no existe.', 'dato')
      if (que === 'cancelar') {
        if (!p.pagado.hasta) throw new Aviso('No tienes un plan activo.')
        await anotando(p)
        if (!p.pagado.cancelado) { await guarda(p.f.id, { cancelo: h }); p.f.campos.cancelo = h; Object.assign(p, pagadoDe(p.f, p.cobros)); p.estatus = estatusDe(p.pagado, h) }
        await suelta(p)
      }
      if (que === 'sigue') { await guarda(p.f.id, { cancelo: null }); await almacen.borra('garantia:' + p.f.id) }
      await tarea(p, x[1], x[2].trim() || 'Lo pidió desde la app.')
      if (que === 'cancelar') await devuelve(p)
      await avisa(a, x[0])
      return { hasta: p.pagado.hasta, activo }
    },

    // ---------- La cuenta ----------
    async cambia(q: Quien, d: Record<string, unknown>): Promise<null> {
      const { f, kid } = await carga(q, d), { ids } = await comun(), x: Record<string, unknown> = {}, campos: Partial<Record<Campo, string>> = {}
      if (d.nombre !== undefined) { const n = texto(d.nombre, 80).replace(/\s+/g, ' '); if (n.length < 2) throw new Aviso('Escribe tu nombre.', 'dato'); x.firstName = primerNombre(n); x.lastName = n.slice(primerNombre(n).length).trim() || null }
      if (d.whatsapp !== undefined && !kid) {
        const t = telefono(texto(d.whatsapp, 30))
        if (!t) throw new Aviso('Revisa tu WhatsApp. Son diez números.', 'dato')
        if (t !== f.whatsapp) { const otro = await ghl.repetido({ number: t }); if (otro && otro.id !== f.id) throw new Aviso('Ese WhatsApp ya es de otra cuenta. Escríbenos y lo arreglamos.', 'dato'); x.phone = t }
      }
      for (const k of ['meta', 'freno', 'talla'] as const) if (d[k] !== undefined && texto(d[k], 80)) campos[k] = texto(d[k], 80)
      if (Object.keys(campos).length) x.customFields = paraCampos(ids, campos)
      if (Object.keys(x).length) await ghl.cambiaContacto(f.id, x)
      return null
    },
    async hijo(q: Quien, d: Record<string, unknown>): Promise<{ id: string }> {
      const { f } = await carga(q, {}), { ids } = await comun(), nombre = texto(d.nombre, 60).replace(/[(),]/g, ' ').replace(/\s+/g, ' ').trim(), nace = texto(d.nacimiento, 10), hay = familiaDe(f.campos.familia)
      if (nombre.length < 2) throw new Aviso('Escribe su nombre.', 'dato')
      if (!/^\d{4}-\d{2}-\d{2}$/.test(nace) || Number.isNaN(Date.parse(nace)) || nace > hoy() || nace < masMeses(hoy(), -18 * 12)) throw new Aviso('Revisa su fecha de nacimiento. Kids es para menores de edad.', 'dato')
      if (hay.length >= 6) throw new Aviso('Escríbenos para agregar a alguien más.')
      const repetido = hay.find((x) => sinAcentos(x.nombre) === sinAcentos(nombre))
      if (repetido) return { id: repetido.id }
      const n = primerNombre(nombre), resto = nombre.slice(n.length).trim()
      const k = await ghl.creaContacto({ firstName: n, ...(resto ? { lastName: resto } : {}), source: 'App', tags: [ETIQUETAS.kids], customFields: paraCampos(ids, { titular: f.id, nacimiento: nace, privacidad: hoy(), ...(texto(d.talla, 10) ? { talla: texto(d.talla, 10) } : {}) }) })
      await guarda(f.id, { familia: [...hay, { nombre, id: k.id }].map((x) => `${x.nombre} (${x.id})`).join(', ') })
      return { id: k.id }
    },
    /** Borra todo lo que la app guarda. Con un plan activo, el equipo cancela el cobro primero y borra la ficha después. */
    async borraCuenta(q: Quien): Promise<{ pendiente: boolean }> {
      const yo = await carga(q, {}), hijos = await Promise.all(familiaDe(yo.f.campos.familia).map((x) => carga(q, { persona: x.id }).catch(() => null))), todos = [...hijos.filter((x) => x !== null), yo]
      const pendiente = todos.some((p) => p.pagado.hasta && p.pagado.hasta >= hoy()) || (await cobros(yo.f.id)).some((c) => c.estado !== 'terminado')
      for (const p of todos) {
        for (const m of p.citas.filter((c) => c.estado === 'apartada' && c.inicia.getTime() > ahora().getTime())) await ghl.estadoCita(m.cita, 'cancelled')
        await almacen.espera.quita(p.f.id)
        await guarda(p.f.id, { carta: null, respuesta: null, archivo: null, frase: null, freno: null, meta: null, palabras: NO, mandar: NO, llamadas: NO, fotos: NO })
      }
      if (pendiente) {
        for (const p of todos) if (p.pagado.hasta) await guarda(p.f.id, { cancelo: hoy() })
        await tarea(yo, `Borrar la cuenta de ${yo.f.nombre}`, 'La persona pidió borrar su cuenta desde la app. Cancela hoy su cobro y borra su ficha en máximo 30 días. Conserva solo los comprobantes de pago que pide la ley.')
        await avisa(yo.f.id, ETIQUETAS.borrar)
      } else for (const p of todos) await ghl.borraContacto(p.f.id)
      await almacen.borra('clases')
      await almacen.sesion.borraTodas(yo.f.id)
      return { pendiente }
    },
  }

  const liga = (x: string | undefined) => (x && URL.canParse(x) && /^https:\/\/[^\s]+$/.test(x) ? x : null)
  /** La página de pago de Go High Level se abre con los datos de quien paga ya escritos. A Mercado Pago directo no se le mandan. */
  function conDatos(x: string | null, f: Ficha) {
    if (!x) return null
    const u = new URL(x), n = primerNombre(f.nombre)
    if (!/(^|\.)(mercadopago|mpago)\./.test(u.hostname)) for (const [k, v] of Object.entries({ firstName: n, lastName: f.nombre.trim().slice(n.length).trim(), email: f.correo, phone: f.whatsapp })) if (v && !u.searchParams.has(k)) u.searchParams.set(k, v)
    return u.href
  }
  return {
    acciones,
    huella,
    /** Guarda una hoja o la voz de la carta. */
    async sube(q: Quien, d: Record<string, unknown>, archivo: Blob): Promise<null> {
      const { f } = await carga(q, d), { ids } = await comun(), tipo = archivo.type.split(';')[0]!, fin = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'audio/mp4': 'mp4', 'video/mp4': 'mp4' } as Record<string, string>)[tipo]
      if (!fin) throw new Aviso('Ese archivo no se puede subir.', 'dato')
      if (archivo.size < 100 || archivo.size > 12_000_000) throw new Aviso('Ese archivo es demasiado grande.', 'dato')
      if (f.archivos.length >= 8) throw new Aviso('Tu carta ya tiene ocho archivos.')
      await tope('sube:' + f.id, 30, 3600)
      await ghl.subeArchivo(f.id, ids.archivo, crypto.randomUUID(), archivo, `carta-${f.archivos.length + 1}.${fin}`)
      return null
    },
    async baja(q: Quien, d: Record<string, unknown>): Promise<{ cuerpo: ReadableStream<Uint8Array> | null; tipo: string }> {
      const { f } = await carga(q, d), x = f.archivos[Number(d.n)]
      if (!x) throw new Aviso('Ese archivo ya no está.', 'dato')
      const r = await ghl.bajaArchivo(x.url), tipo = /^(image\/(jpeg|png)|audio\/mp4|video\/mp4)$/.test(x.tipo) ? x.tipo : esVoz(x.tipo, x.nombre) ? 'audio/mp4' : 'image/jpeg'
      return { cuerpo: r.body, tipo }
    },
    /** Lo que corre solo: reparte los lugares libres y, de madrugada, pone al día las cuentas de cada persona. */
    async reloj(cuantos = 40, ritmo = 1200): Promise<{ esperas: number; revisadas: number; termino: boolean }> {
      await almacen.limpia()
      const clases = await almacen.espera.clases()
      for (const c of clases) await reparteLuego(c)
      const h = hoy(), r = await almacen.lee<{ fecha: string; sigue: (string | number)[] | null }>('revision'), sigue = r?.fecha === h ? r.sigue : []
      if (horaDe(ahora()) < '04:00' || sigue === null || !(await almacen.candado('revisando', 240))) return { esperas: clases.length, revisadas: 0, termino: sigue === null }
      try {
        const { ids } = await comun(), filtro = [{ group: 'OR', filters: [ETIQUETAS.cuenta, ETIQUETAS.kids].map((value) => ({ field: 'tags', operator: 'eq', value })) }]
        const { contacts = [] } = await ghl.busca(filtro, cuantos, sigue.length ? sigue : undefined)
        for (let i = 0; i < contacts.length; i += 4) {
          const t = Date.now()
          await Promise.all(contacts.slice(i, i + 4).map(async (k) => {
            try {
              const f = fichaDe(k, ids), titular = f.campos.titular ? await ficha(f.campos.titular) : null, p = await arma(f, titular, await ghl.citasDe(f.id))
              // Si esa noche no se pudieron leer sus pagos, no se le quita nada.
              if (!dudosos.has((titular ?? f).id)) { await suelta(p); await revisaCobros(p); await devuelve(p) }
              await escribe(p)
            } catch (e) { anota('revision', e) }
          }))
          const falta = ritmo - (Date.now() - t)
          if (falta > 0 && i + 4 < contacts.length) await new Promise((s) => setTimeout(s, falta))
        }
        const ultimo = contacts.length === cuantos ? contacts.at(-1)?.searchAfter ?? null : null
        await almacen.pon('revision', { fecha: h, sigue: ultimo }, 2 * 86400)
        return { esperas: clases.length, revisadas: contacts.length, termino: !ultimo }
      } finally { await almacen.borra('revisando') }
    },
    async salud() {
      const lee = async (f: () => Promise<unknown>) => { try { await f(); return true } catch (e) { anota('salud', e); return e instanceof FalloGhl ? `${e.estado}` : e instanceof Error && e.message.startsWith('Faltan campos') ? e.message : 'falla' } }
      const datos = await lee(() => almacen.lee('x')), gohighlevel = datos === true ? await lee(comun) : 'sin revisar', c = gohighlevel === true ? await comun() : null
      return { datos, gohighlevel, clases: c ? c.calendarios.filter((x) => x.activo).length : null, codigo_de_entrada: c ? Boolean(c.valores.codigo) : null, ligas_de_pago: c ? PLANES.filter((x) => liga(c.valores[`liga_${x.clave}` as Valor])).map((x) => x.nombre) : null }
    },
  }
}
export type Servicio = ReturnType<typeof crearServicio>
export type Acciones = Servicio['acciones']
export type Accion = keyof Acciones

export const correoCodigo = (codigo: string) => `<div style="font-family:Arial,Helvetica,sans-serif;color:#161616;max-width:440px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 8px;font-size:16px">Este es tu código para entrar a la app de Unbroken Studio:</p>
<p style="margin:0 0 16px;font-size:36px;font-weight:bold;letter-spacing:6px">${codigo}</p>
<p style="margin:0;font-size:16px;line-height:24px">Sirve quince minutos. Si no lo pediste, ignora este correo.</p></div>`
