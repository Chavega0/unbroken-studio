// Stripe, Go High Level y la puerta de internet. Nada sale a cuentas reales.
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import Stripe from 'stripe'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { instante } from '../compartido/fechas.ts'
import { MENSAJES } from '../compartido/mensajes.ts'
import * as s from '../compartido/servicio.ts'
import type { Donde, Filas, Persona, Tabla } from '../compartido/tipos.ts'
import { crearApi } from '../servidor/api.ts'
import { contenido, enviaAvisos, etiqueta, ghlReal } from '../servidor/ghl.ts'
import { cobradorStripe } from '../servidor/stripe.ts'
import { mundo, PLANES, type Mundo } from './mundo.ts'

const seg = (f: string) => instante(f, '12:00').getTime() / 1000
interface Pedido { metodo: string; ruta: string; cuerpo: Record<string, unknown>; cabeceras: Record<string, unknown> }
/** Un servidor de mentira que apunta lo que recibe y contesta lo que se le diga. */
async function falso(responde: (p: Pedido) => unknown) {
  const pedidos: Pedido[] = []
  const srv: Server = createServer(async (req, res) => {
    let t = ''; for await (const x of req) t += x
    const cuerpo = !t ? {} : t.startsWith('{') ? JSON.parse(t) : Object.fromEntries(new URLSearchParams(t))
    const p = { metodo: req.method!, ruta: decodeURIComponent(req.url!), cuerpo, cabeceras: req.headers }
    pedidos.push(p)
    const r = responde(p) as { __estado?: number } | undefined
    res.writeHead(r?.__estado ?? (r === undefined ? 404 : 200), { 'content-type': 'application/json' }).end(JSON.stringify(r ?? { error: { message: 'no existe' } }))
  })
  await new Promise<void>((ok) => srv.listen(0, '127.0.0.1', ok))
  return { pedidos, puerto: (srv.address() as AddressInfo).port, fin: () => new Promise((ok) => srv.close(ok)), dichos: () => pedidos.map((p) => `${p.metodo} ${p.ruta.split('?')[0]}`) }
}

describe('Stripe acepta lo que le mandamos (stripe-mock, el simulador oficial)', async () => {
  const mock = new Stripe('sk_test_123', { host: '127.0.0.1', port: 12111, protocol: 'http', maxNetworkRetries: 0 })
  const hay = await fetch('http://127.0.0.1:12111/v1/customers', { headers: { authorization: 'Bearer sk_test_123' } }).then((r) => r.ok, () => false)
  it.runIf(hay)('inscribir, pagar, tarjeta, mover, cancelar y terminar', async () => {
    const m = await mundo('memoria'), q = await m.nuevo('ana@prueba.local')
    const { persona } = await s.crearCuenta(m.como(q), { nombre: 'Ana', whatsapp: '5512345678', privacidad: true })
    const p = (await m.base.tx((t) => t.una('personas', { id: persona }))) as Persona, c = cobradorStripe(mock, m.base, 'https://socios.ejemplo.mx')
    for (const clave of ['comercial', 'elite', 'dos'])
      for (const forma of ['tarjeta', 'oxxo'] as const) {
        const plan = PLANES.find((x) => x.clave === clave)!
        expect((await c.inscribir({ pagador: p, persona: p, plan, precio: plan.precio, inscripcion: clave === 'elite' ? 0 : 1000, fundador: false, grupo: null, forma })).url).toMatch(/^https:/)
        expect((await c.pagar({ pagador: p, persona: p, plan, monto: plan.precio, forma })).url).toMatch(/^https:/)
      }
    expect((await c.tarjeta({ cliente: 'cus_1' })).url).toMatch(/^https:/)
    await c.mover('sub_1', '2027-03-05'); await c.cancelar('sub_1', true); await c.terminar('sub_1')
    expect(await c.pagadaAparte('sub_1', 'efectivo')).toMatchObject({ referencia: expect.any(String) })
    await m.fin()
  })
})

describe('lo que Stripe avisa llega a la cuenta de cada persona', () => {
  let m: Mundo, st: Awaited<ReturnType<typeof falso>>, stripe: Stripe, api: (r: Request) => Promise<Response>, ana: s.Quien, id: string, n = 0
  const facturas: Record<string, object> = {}
  const factura = (i: string, hasta: string, x: object = {}) => (facturas[i] = {
    id: i, object: 'invoice', status: 'open', total: 179900, billing_reason: 'subscription_cycle', hosted_invoice_url: 'https://invoice.stripe.com/' + i, metadata: {}, attempt_count: 1,
    parent: { type: 'subscription_details', subscription_details: { subscription: 'sub_1', metadata: {} } },
    lines: { data: [{ parent: { type: 'subscription_item_details' }, period: { start: 0, end: seg(hasta) } }, { parent: { type: 'invoice_item_details' }, period: { start: 0, end: 0 } }] }, ...x,
  })
  beforeAll(async () => {
    st = await falso((p) => {
      const [r, q] = p.ruta.split('?'), i = r!.split('/')[3]!
      if (p.metodo === 'GET' && r === '/v1/invoices') return { object: 'list', data: Object.values(facturas).filter((f) => (f as { status: string }).status === (new URLSearchParams(q).get('status') ?? 'open')), has_more: false }
      if (r!.startsWith('/v1/invoices/')) { if (r!.endsWith('/pay')) (facturas[i] as { status: string }).status = 'paid'; if (r!.endsWith('/void')) (facturas[i] as { status: string }).status = 'void'; return facturas[i] }
      if (r!.startsWith('/v1/payment_intents/')) return { id: i, object: 'payment_intent', latest_charge: { id: 'ch_1', receipt_url: 'https://pay.stripe.com/recibo' }, next_action: { oxxo_display_details: { hosted_voucher_url: 'https://pagos.stripe.com/oxxo' } } }
      if (r!.startsWith('/v1/subscriptions/')) return { id: i, object: 'subscription' }
      if (r === '/v1/invoice_payments') return { object: 'list', data: [{ invoice: 'in_2' }], has_more: false }
      return undefined
    })
    stripe = new Stripe('sk_test_123', { host: '127.0.0.1', port: st.puerto, protocol: 'http', maxNetworkRetries: 0 })
  })
  afterAll(async () => { await st.fin(); await m.fin() })
  beforeEach(async () => {
    await m?.fin(); m = await mundo('memoria'); st.pedidos.length = 0
    for (const k of Object.keys(facturas)) delete facturas[k]
    api = crearApi({ STRIPE_WEBHOOK_SECRET: 'whsec_1' }, { base: m.base, stripe, ahora: m.ahora })
    ana = await m.nuevo('ana@prueba.local')
    id = (await s.crearCuenta(m.como(ana), { nombre: 'Ana', whatsapp: '5512345678', privacidad: true })).persona
  })
  async function llega(type: string, object: object, evento = 'evt_' + ++n, firma = 'whsec_1') {
    const payload = JSON.stringify({ id: evento, object: 'event', type, data: { object } })
    const sig = await stripe.webhooks.generateTestHeaderStringAsync({ payload, secret: firma })
    return (await api(new Request('https://socios.ejemplo.mx/api/stripe', { method: 'POST', body: payload, headers: { 'stripe-signature': sig } }))).status
  }
  const filas = <K extends Tabla>(t: K, d?: Donde<Filas[K]>) => m.base.tx((x) => x.lista(t, d))
  const ver = () => s.panel(m.como(ana), { persona: id })
  const alta = (x: object = {}, md: object = {}) => ({
    id: 'cs_1', object: 'checkout.session', payment_status: 'paid', amount_total: 249800, customer: 'cus_1', subscription: 'sub_1', invoice: 'in_1', payment_intent: null,
    metadata: { tipo: 'alta', persona: id, plan: 'comercial', precio: '1799', inscripcion: '699', fundador: 'si', grupo: '', forma: 'tarjeta', ...md }, ...x,
  })

  it('una firma falsa no entra', async () => { expect(await llega('checkout.session.completed', alta(), 'evt_x', 'whsec_otra')).toBe(400); expect((await ver()).estatus.clave).toBe('prueba') })

  it('tarjeta: alta, aviso repetido, cobro del mes, cobro que no pasa y pago después', async () => {
    factura('in_1', '2027-02-05', { billing_reason: 'subscription_create', status: 'paid' })
    // La factura puede llegar antes que la inscripción
    expect(await llega('invoice.paid', facturas.in_1!)).toBe(200)
    expect([await llega('checkout.session.completed', alta(), 'evt_a'), await llega('checkout.session.completed', alta(), 'evt_a')]).toEqual([200, 200])
    expect(await ver()).toMatchObject({ estatus: { clave: 'corriente', proximo: '2027-02-05', automatico: true }, plan: { fundador: true }, pagos: [{ monto: 2498, recibo: 'https://invoice.stripe.com/in_1' }] })
    m.hora('2027-02-05', '13:00')
    await llega('invoice.payment_failed', factura('in_2', '2027-03-05'))
    expect((await ver()).estatus).toMatchObject({ clave: 'pendiente', limite: '2027-02-10' })
    const fallo = await contenido(m.base, (await filas('envios', { evento: 'cobro_fallido' }))[0]!, '2027-02-05')
    expect(MENSAJES.cobro_fallido.texto(fallo.valores, 'Ana')).toBe('Hola, Ana. Tu tarjeta no pasó. Tienes hasta el 10 de febrero para pagar $1,799 con otra tarjeta o en OXXO, desde tu cuenta.')
    await llega('invoice.payment_failed', { ...facturas.in_2, attempt_count: 2 })
    await llega('invoice.paid', { ...facturas.in_2, status: 'paid' })
    expect((await ver()).estatus).toMatchObject({ clave: 'corriente', proximo: '2027-03-05' })
    expect((await filas('envios')).map((e) => e.evento)).toEqual(['cuenta', 'inscrito', 'cobro_fallido', 'cobro_fallido', 'pago'])
    // Una factura de $0 es del mes de pausa y no se anota
    await llega('invoice.paid', factura('in_0', '2027-04-05', { total: 0 }))
    expect((await filas('pagos')).length).toBe(2)
    await llega('charge.refunded', { id: 'ch_1', object: 'charge', refunded: true, payment_intent: 'pi_2' })
    expect((await filas('pagos', { referencia: 'in_2' }))[0]!.estado).toBe('devuelto')
  })

  it('OXXO: la ficha queda pendiente y al pagar se activa', async () => {
    const x = alta({ payment_status: 'unpaid', subscription: null, invoice: null, payment_intent: 'pi_1' }, { forma: 'oxxo' })
    await llega('checkout.session.completed', x)
    expect(await ver()).toMatchObject({ estatus: { clave: 'prueba' }, pagos: [{ estado: 'pendiente', monto: 2498, recibo: 'https://pagos.stripe.com/oxxo' }] })
    m.hora('2027-01-06', '09:00')
    await llega('checkout.session.async_payment_succeeded', { ...x, payment_status: 'paid' })
    expect(await ver()).toMatchObject({ estatus: { clave: 'corriente', proximo: '2027-02-06', automatico: false }, pagos: [{ estado: 'pagado', forma: 'oxxo' }] })
    expect((await filas('pagos')).length).toBe(1)
  })

  it('una ficha de OXXO que nadie paga queda vencida y no activa nada', async () => {
    const x = alta({ payment_status: 'unpaid', subscription: null, invoice: null, payment_intent: 'pi_1' }, { forma: 'oxxo' })
    await llega('checkout.session.completed', x); await llega('checkout.session.async_payment_failed', x)
    expect(await ver()).toMatchObject({ estatus: { clave: 'prueba' }, pagos: [{ estado: 'vencido' }] })
  })

  it('pagar aparte con tarjeta automática cierra su factura abierta', async () => {
    factura('in_1', '2027-02-05', { billing_reason: 'subscription_create', status: 'paid' }); await llega('checkout.session.completed', alta())
    m.hora('2027-02-08', '13:00'); factura('in_3', '2027-03-05')
    await llega('checkout.session.async_payment_succeeded', { ...alta({ subscription: null, invoice: null, payment_intent: 'pi_9', amount_total: 179900 }), metadata: { tipo: 'mensualidad', persona: id, plan: 'comercial', forma: 'oxxo' } })
    expect(st.dichos()).toContain('POST /v1/invoices/in_3/pay')
    await llega('invoice.paid', { ...facturas.in_3 as object, metadata: { forma: 'oxxo' } })
    expect((await ver()).estatus).toMatchObject({ clave: 'corriente', proximo: '2027-03-05' })
    expect((await filas('pagos')).map((p) => [p.referencia, p.forma])).toEqual([['in_1', 'tarjeta'], ['in_3', 'oxxo']])
  })

  it('cambiar a Élite termina la mensualidad, y terminar en Stripe da de baja', async () => {
    factura('in_1', '2027-02-05', { billing_reason: 'subscription_create', status: 'paid' }); await llega('checkout.session.completed', alta())
    await llega('checkout.session.completed', alta({ subscription: null, invoice: null, payment_intent: 'pi_e' }, { plan: 'elite', precio: '18000', inscripcion: '0', fundador: 'no' }))
    expect(st.dichos()).toContain('DELETE /v1/subscriptions/sub_1')
    await llega('customer.subscription.deleted', { id: 'sub_1', object: 'subscription' })
    expect((await ver()).estatus).toMatchObject({ clave: 'corriente', proximo: '2028-02-05', termina: null })
  })

  it('cancelar desde el panel de Stripe se refleja aquí', async () => {
    factura('in_1', '2027-02-05', { billing_reason: 'subscription_create', status: 'paid' }); await llega('checkout.session.completed', alta())
    await llega('customer.subscription.updated', { id: 'sub_1', object: 'subscription', cancel_at_period_end: true })
    expect((await ver()).estatus.termina).toBe('2027-02-05')
    m.hora('2027-02-05', '12:05'); await llega('customer.subscription.deleted', { id: 'sub_1', object: 'subscription' }); await s.tareas(m.como(null))
    expect([(await ver()).estatus.clave, (await filas('envios', { evento: 'baja' })).length]).toEqual(['baja', 1])
  })
})

describe('Go High Level', () => {
  let m: Mundo, g: Awaited<ReturnType<typeof falso>>, roto = 0
  beforeAll(async () => {
    g = await falso((p) => {
      if (roto) return { __estado: roto, message: 'no' }
      if (p.ruta.startsWith('/locations/loc/customFields')) return p.metodo === 'GET' ? { customFields: [{ id: 'cf_estatus', name: 'UBKN Estatus' }] } : { customField: { id: 'cf_' + String(p.cuerpo.name).slice(5).toLowerCase(), name: p.cuerpo.name } }
      if (p.ruta === '/contacts/upsert') return { new: true, contact: { id: 'contacto1' } }
      return { tags: [] }
    })
  })
  beforeEach(async () => { await m?.fin(); m = await mundo('memoria'); g.pedidos.length = 0; roto = 0 })
  afterAll(async () => { await g.fin(); await m.fin() })
  const manda = (x = ghlReal('pit', 'loc', `http://127.0.0.1:${g.puerto}`)) => enviaAvisos(m.base, x, m.ahora, '2027-01-05')
  const pendientes = () => m.base.tx((t) => t.lista('envios', { enviado: null }))

  it('actualiza el contacto, crea los campos y deja una sola etiqueta', async () => {
    const q = await m.nuevo('mama@prueba.local')
    await s.crearCuenta(m.como(q), { nombre: 'Marina Ruiz Soto', whatsapp: '5512345678', privacidad: true, hijo: 'Leo', fuente: 'Instagram' })
    await m.clase({ dia: 4, hora: '16:30', tipo: 'kids', nombre: 'Kids' })
    const leo = (await s.miCuenta(m.como(q))).personas[1]!.id, k = (await s.clases(m.como(q), { persona: leo }))[0]!
    await s.apartar(m.como(q), { persona: leo, clase: k.id })
    expect(await manda()).toEqual({ enviados: 2, errores: 0 })
    const ups = g.pedidos.filter((p) => p.ruta === '/contacts/upsert'), campos = (ups[1]!.cuerpo.customFields as { id: string; fieldValue: string }[])
    expect(ups[1]!.cuerpo).toMatchObject({ locationId: 'loc', firstName: 'Marina', lastName: 'Ruiz Soto', email: 'mama@prueba.local', phone: '+525512345678' })
    expect(Object.fromEntries(campos.map((c) => [c.id, c.fieldValue]))).toMatchObject({ cf_para: 'Leo', cf_estatus: 'De prueba', cf_clase: 'jueves 7 de enero, 4:30 pm', 'cf_llego por': 'Instagram' })
    const post = g.pedidos.filter((p) => p.metodo === 'POST' && p.ruta === '/contacts/contacto1/tags')
    expect(post.map((p) => p.cuerpo.tags)).toEqual([['ubkn cuenta'], ['ubkn prueba apartada']])
    expect(g.pedidos.filter((p) => p.metodo === 'DELETE').length).toBe(2)
    expect(g.pedidos[0]!.cabeceras).toMatchObject({ authorization: 'Bearer pit', version: '2021-07-28' })
    expect([(await pendientes()).length, await manda()]).toEqual([0, { enviados: 0, errores: 0 }])
  })
  it('si está caído lo intenta después, si se satura espera, y un aviso viejo ya no manda mensaje', async () => {
    await s.crearCuenta(m.como(await m.nuevo('a@prueba.local')), { nombre: 'Ana', whatsapp: '5512345678', privacidad: true })
    roto = 500; expect(await manda()).toEqual({ enviados: 0, errores: 1 })
    expect((await pendientes())[0]).toMatchObject({ intentos: 1, tomado: null, error: expect.stringContaining('500') })
    roto = 429; expect(await manda()).toEqual({ enviados: 0, errores: 0 }); expect((await pendientes())[0]!.intentos).toBe(1)
    roto = 0; m.hora('2027-01-07', '10:00'); g.pedidos.length = 0
    expect(await manda()).toEqual({ enviados: 1, errores: 0 })
    expect(g.dichos().filter((x) => x.includes('/tags'))).toEqual([])
    expect(etiqueta('prueba_no_llego')).toBe('ubkn prueba no llego')
  })
  it('dos envíos a la vez no mandan lo mismo', async () => {
    for (let i = 0; i < 5; i++) await s.crearCuenta(m.como(await m.nuevo(`a${i}@prueba.local`)), { nombre: 'Ana ' + i, whatsapp: '551234567' + i, privacidad: true })
    const r = await Promise.all([manda(), manda(), manda()])
    expect(r.reduce((x, y) => x + y.enviados, 0)).toBe(5)
    expect(g.pedidos.filter((p) => p.ruta === '/contacts/upsert').length).toBe(5)
  })
})

describe('recordatorios y caja', () => {
  it('recuerda la prueba un día antes y el mismo día, y nunca de noche', async () => {
    const m = await mundo('memoria'), q = await m.nuevo('p@prueba.local')
    const { persona } = await s.crearCuenta(m.como(q), { nombre: 'Paola', whatsapp: '5512345678', privacidad: true })
    await m.clase({ dia: 4, hora: '19:00' })
    await s.apartar(m.como(q), { persona, clase: (await s.clases(m.como(q), { persona }))[0]!.id })
    const van = async (f: string, h: string) => { m.hora(f, h); await s.tareas(m.como(null)); await s.tareas(m.como(null)); return (await m.base.tx((t) => t.lista('envios'))).map((e) => e.evento).slice(2) }
    expect(await van('2027-01-05', '12:00')).toEqual([])
    expect(await van('2027-01-06', '02:00')).toEqual([])
    expect(await van('2027-01-06', '09:05')).toEqual(['prueba_manana'])
    expect(await van('2027-01-07', '09:05')).toEqual(['prueba_manana', 'prueba_hoy'])
    expect(await van('2027-01-07', '20:05')).toEqual(['prueba_manana', 'prueba_hoy', 'prueba_no_llego'])
  })
  it('tocar dos veces Cobrar anota un solo pago, y un nombre repetido se avisa en la puerta', async () => {
    const m = await mundo('memoria'), rec = await m.equipo('Recepcion', 'recepcion'), clave = s.idNuevo()
    await m.clase({ dia: 2, hora: '19:00' })
    const alta = async (correo: string, w: string) => (await s.alta(m.como(rec), { nombre: 'Luis Pérez', correo, whatsapp: w })).persona
    const uno = await alta('a@prueba.local', '5511111111'), dos = await alta('b@prueba.local', '5522222222')
    m.hora('2027-01-05', '18:50')
    expect((await s.registrarVisita(m.como(rec), { persona: uno })).nota).not.toContain('mismo nombre')
    expect((await s.registrarVisita(m.como(rec), { persona: dos })).nota).toContain('Ya vino alguien con ese mismo nombre')
    await Promise.all([1, 2].map(() => s.cobrar(m.como(rec), { persona: uno, forma: 'efectivo', plan: 'comercial', clave })))
    expect((await m.base.tx((t) => t.lista('pagos'))).length).toBe(1)
    expect((await s.ficha(m.como(rec), { persona: uno })).estatus.proximo).toBe('2027-02-05')
  })
})
