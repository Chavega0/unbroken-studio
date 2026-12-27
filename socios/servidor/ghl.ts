// Le cuenta a Go High Level lo que pasa aquí: quién es, cómo va y qué acaba de ocurrir.
// Cada aviso actualiza el contacto y le deja una sola etiqueta "ubkn ...". Allá, esa etiqueta arranca el mensaje.
import { textoFecha } from '../compartido/fechas.ts'
import { estatusDe, NOMBRES, primerNombre } from '../compartido/reglas.ts'
import type { Base, Envio, Persona } from '../compartido/tipos.ts'

export const EVENTOS = [
  'cuenta', 'prueba_apartada', 'prueba_manana', 'prueba_hoy', 'prueba_tomada', 'prueba_no_llego', 'lugar_libre', 'clase_cancelada', 'visita', 'visita_quitada', 'premio', 'falta',
  'inscrito', 'por_vencer', 'pago', 'cobro_fallido', 'vencido', 'renovacion', 'fin_fundador', 'pareja_sola', 'pausa', 'regresa_pronto', 'regreso', 'cancelacion', 'sigue', 'baja',
] as const
export const etiqueta = (evento: string) => 'ubkn ' + evento.replaceAll('_', ' ')
const TODAS = EVENTOS.map(etiqueta)
/** Datos que se guardan en el contacto. Go High Level los usa dentro de los mensajes. */
export const CAMPOS = ['Para', 'Estatus', 'Plan', 'Monto', 'Fecha', 'Clase', 'HITs', 'Detalle', 'Meta', 'Ultima visita', 'Llego por', 'Kids'] as const
export type Valores = Partial<Record<(typeof CAMPOS)[number], string>>
export interface Contacto { nombre: string; correo: string | null; whatsapp: string | null }
export interface Ghl { manda(x: Contacto, valores: Valores, evento: string | null): Promise<string> }
export class Saturado extends Error {}

export function ghlReal(token: string, locationId: string, raiz = 'https://services.leadconnectorhq.com'): Ghl {
  async function pide(method: string, ruta: string, cuerpo?: unknown) {
    const r = await fetch(raiz + ruta, {
      method, signal: AbortSignal.timeout(10_000), ...(cuerpo ? { body: JSON.stringify(cuerpo) } : {}),
      headers: { authorization: `Bearer ${token}`, version: '2021-07-28', accept: 'application/json', ...(cuerpo ? { 'content-type': 'application/json' } : {}) },
    })
    if (r.status === 429) throw new Saturado()
    if (!r.ok) throw new Error(`Go High Level respondió ${r.status} en ${method} ${ruta.replace(/\/[A-Za-z0-9]{15,}/g, '/…')}: ${(await r.text()).slice(0, 160)}`)
    return r.json() as Promise<Record<string, unknown>>
  }
  // Los campos se crean solos la primera vez.
  let campos: Promise<Map<string, string>> | null = null
  const ids = () => (campos ??= (async () => {
    type Campo = { id: string; name: string }
    const hay = new Map(((await pide('GET', `/locations/${locationId}/customFields?model=contact`)).customFields as Campo[]).map((c) => [c.name.toLowerCase(), c.id]))
    for (const c of CAMPOS) {
      const name = 'UBKN ' + c
      if (!hay.has(name.toLowerCase())) hay.set(name.toLowerCase(), ((await pide('POST', `/locations/${locationId}/customFields`, { name, dataType: 'TEXT', model: 'contact' })).customField as Campo).id)
    }
    return hay
  })().catch((e) => { campos = null; throw e }))
  return {
    async manda(x, valores, evento) {
      const id = await ids(), nombre = primerNombre(x.nombre), apellidos = x.nombre.trim().slice(nombre.length).trim()
      const r = await pide('POST', '/contacts/upsert', {
        locationId, firstName: nombre, ...(apellidos ? { lastName: apellidos } : {}), ...(x.correo ? { email: x.correo } : {}), ...(x.whatsapp ? { phone: x.whatsapp } : {}),
        customFields: Object.entries(valores).map(([k, v]) => ({ id: id.get(('ubkn ' + k).toLowerCase()), fieldValue: v })),
      })
      const contacto = (r.contact as { id: string }).id
      if (evento) {
        // Quitar y volver a poner: si ya tenía la etiqueta, Go High Level no arranca nada.
        await pide('DELETE', `/contacts/${contacto}/tags`, { tags: TODAS })
        await pide('POST', `/contacts/${contacto}/tags`, { tags: [etiqueta(evento)] })
      }
      return contacto
    },
  }
}

// Lo que dice "UBKN Detalle" en cada aviso. Nunca va vacío en un mensaje: WhatsApp no lo entrega.
const DETALLE: Record<string, (d: Record<string, unknown>) => string> = {
  inscrito: (d) => (d.regresa ? 'Los HITs ganados se conservan' : 'Los guantes esperan en recepción'),
  por_vencer: (d) => (d.automatico ? 'Se cobra solo a tu tarjeta' : 'En tu cuenta o en recepción'),
  cancelacion: () => 'No lo dijo',
}
const fecha = (x: unknown) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}/.test(x) ? textoFecha(x.slice(0, 10)) : '')
export async function contenido(base: Base, e: Envio, hoy: string) {
  return base.tx(async (t) => {
    const p = (await t.una('personas', { id: e.persona_id })) as Persona, tutor = p.tutor_id ? await t.una('personas', { id: p.tutor_id }) : null, c = tutor ?? p
    const m = await t.una('membresias', { persona_id: p.id }), a = (await t.lista('ajustes'))[0]!, x = estatusDe(m, hoy, a), plan = m ? await t.una('planes', { clave: m.plan }) : null, d = e.datos
    const monto = d.monto ?? d.pago ?? x.monto
    const valores: Valores = {
      Para: p.nombre, Estatus: NOMBRES[x.clave], Plan: plan?.nombre ?? '', Monto: monto ? '$' + Number(monto).toLocaleString('en-US') : '',
      Fecha: fecha(d.fecha ?? d.limite ?? d.regresa ?? d.entrena_hasta ?? d.proximo ?? x.proximo), HITs: String(p.hits), Meta: p.meta ?? 'Por preguntar',
      'Ultima visita': p.ultima_visita ? fecha(p.ultima_visita) : '', 'Llego por': c.fuente ?? '',
      Detalle: String(d.premio ?? d.motivo ?? DETALLE[e.evento]?.(d) ?? ''), Kids: tutor ? 'Sí' : 'No', ...(d.clase ? { Clase: String(d.clase) } : {}),
    }
    return { contacto: { nombre: c.nombre, correo: c.correo, whatsapp: c.whatsapp }, id: c.id, ghl: c.ghl_contact_id, valores }
  })
}

const INTENTOS = 8, MAXIMO = 24 * 3600e3
/** Manda lo pendiente. Si algo falla, se intenta otra vez en la siguiente vuelta. */
export async function enviaAvisos(base: Base, ghl: Ghl, ahora: () => Date, hoy: string, tope = 30) {
  const t0 = Date.now()
  const grupo = await base.tx(async (t) => {
    await t.candado('envios')
    const antes = new Date(ahora().getTime() - 2 * 60e3).toISOString()
    const xs = (await t.lista('envios', { enviado: null, intentos: { antes: INTENTOS } }, { orden: 'creado', limite: 200 })).filter((x) => !x.tomado || x.tomado < antes).slice(0, tope)
    if (xs.length) await t.cambia('envios', { id: { en: xs.map((x) => x.id) } }, { tomado: ahora().toISOString() })
    return xs
  })
  const r = { enviados: 0, errores: 0 }, suelta = (id: string, x: Partial<Envio>) => base.tx((t) => t.cambia('envios', { id }, { tomado: null, ...x }))
  for (const [i, e] of grupo.entries()) {
    if (Date.now() - t0 > 40_000) { for (const y of grupo.slice(i)) await suelta(y.id, {}); break }
    try {
      const x = await contenido(base, e, hoy)
      // Un aviso de más de un día ya no sirve como mensaje: solo pone al día los datos.
      const contacto = await ghl.manda(x.contacto, x.valores, ahora().getTime() - Date.parse(e.creado) > MAXIMO ? null : e.evento)
      if (contacto !== x.ghl) await base.tx((t) => t.cambia('personas', { id: x.id }, { ghl_contact_id: contacto }))
      await suelta(e.id, { enviado: ahora().toISOString(), error: null })
      r.enviados++
    } catch (err) {
      if (err instanceof Saturado) { for (const y of grupo.slice(i)) await suelta(y.id, {}); break }
      await suelta(e.id, { intentos: e.intentos + 1, error: String((err as Error).message).slice(0, 300) })
      r.errores++
    }
  }
  return r
}
