// Cobros con Stripe. Los precios salen de la base de datos; en Stripe solo viven los productos, para los reportes.
import Stripe from 'stripe'
import { fechaDe, instante } from '../compartido/fechas.ts'
import {
  activar, Aviso, cambioSub, conStripe, pagoDevuelto, pagoFallido, pagoPendiente, pagoRecibido, pagoVencido, terminoSub, type Cobrador, type Contexto,
} from '../compartido/servicio.ts'
import type { Base, Forma, Persona } from '../compartido/tipos.ts'

const centavos = (x: number) => x * 100
const idDe = (x: string | { id: string } | null | undefined) => (typeof x === 'string' ? x : x?.id ?? null)

/** Hasta qué día cubre una factura de mensualidad. */
function hastaDe(f: Stripe.Invoice) {
  const fin = f.lines.data.filter((l) => l.parent?.type === 'subscription_item_details').map((l) => l.period.end)
  return fin.length ? fechaDe(new Date(Math.max(...fin) * 1000)) : null
}

export function cobradorStripe(stripe: Stripe, base: Base, sitio: string): Cobrador {
  const listos = new Map<string, Promise<unknown>>()
  // Los productos se crean solos la primera vez, con un nombre fijo para no duplicarlos.
  function producto(id: string, name: string) {
    if (!listos.has(id))
      listos.set(id, stripe.products.create({ id, name }).catch((e) => {
        if (e?.code !== 'resource_already_exists') { listos.delete(id); throw e }
      }))
    return listos.get(id)!.then(() => id)
  }
  async function cliente(p: Persona) {
    if (p.stripe_customer_id) return p.stripe_customer_id
    const x = await stripe.customers.create(
      { name: p.nombre, ...(p.correo ? { email: p.correo } : {}), ...(p.whatsapp ? { phone: p.whatsapp } : {}), preferred_locales: ['es-419'], metadata: { persona: p.id } },
      { idempotencyKey: 'cliente-' + p.id },
    )
    await base.tx((t) => t.cambia('personas', { id: p.id }, { stripe_customer_id: x.id }))
    return x.id
  }
  /** Si dejó una página de pago abierta, se cierra: así nadie paga dos veces lo mismo. */
  async function cierraAbiertas(customer: string, persona: string) {
    const x = await stripe.checkout.sessions.list({ customer, status: 'open', limit: 20 })
    for (const s of x.data) if (s.metadata?.persona === persona) await stripe.checkout.sessions.expire(s.id).catch(() => {})
  }
  const regreso = (forma: Forma) => ({ success_url: `${sitio}/?pago=${forma === 'oxxo' ? 'oxxo' : 'listo'}`, cancel_url: `${sitio}/?pago=despues`, locale: 'es-419' as const })
  const oxxo = { allowed_payment_method_types: ['oxxo' as const], payment_method_options: { oxxo: { expires_after_days: 3 } } }
  const url = (s: { url: string | null }) => { if (!s.url) throw new Error('Stripe no regresó el link'); return { url: s.url } }
  async function abierta(sub: string) { return (await stripe.invoices.list({ subscription: sub, status: 'open', limit: 1 })).data[0] ?? null }

  return {
    async inscribir(x) {
      const customer = await cliente(x.pagador), anual = x.plan.meses === 12
      await cierraAbiertas(customer, x.persona.id)
      const plan = await producto('ubkn_' + x.plan.clave, `Unbroken Studio, ${x.plan.nombre}`)
      const metadata = {
        tipo: 'alta', persona: x.persona.id, plan: x.plan.clave, precio: String(x.precio), inscripcion: String(x.inscripcion),
        fundador: x.fundador ? 'si' : 'no', grupo: x.grupo ?? '', forma: x.forma,
      }
      const extra = x.inscripcion
        ? [{ quantity: 1, price_data: { currency: 'mxn', product: await producto('ubkn_inscripcion', 'Unbroken Studio, Inscripción con guantes'), unit_amount: centavos(x.inscripcion) } }]
        : []
      const cuota = { currency: 'mxn', product: plan, unit_amount: centavos(x.precio) }
      if (x.forma === 'tarjeta' && !anual)
        return url(await stripe.checkout.sessions.create({
          mode: 'subscription', customer, allowed_payment_method_types: ['card'], metadata, subscription_data: { metadata },
          line_items: [{ quantity: 1, price_data: { ...cuota, recurring: { interval: 'month' } } }, ...extra], ...regreso(x.forma),
        }))
      return url(await stripe.checkout.sessions.create({
        mode: 'payment', customer, metadata, payment_intent_data: { metadata }, line_items: [{ quantity: 1, price_data: cuota }, ...extra],
        ...(x.forma === 'oxxo' ? oxxo : { allowed_payment_method_types: ['card'], payment_method_options: { card: { installments: { enabled: true } } } }), ...regreso(x.forma),
      }))
    },
    async pagar(x) {
      const customer = await cliente(x.pagador)
      await cierraAbiertas(customer, x.persona.id)
      const metadata = { tipo: 'mensualidad', persona: x.persona.id, plan: x.plan.clave, forma: x.forma }
      return url(await stripe.checkout.sessions.create({
        mode: 'payment', customer, metadata, payment_intent_data: { metadata },
        line_items: [{ quantity: 1, price_data: { currency: 'mxn', product: await producto('ubkn_' + x.plan.clave, `Unbroken Studio, ${x.plan.nombre}`), unit_amount: centavos(x.monto) } }],
        ...(x.forma === 'oxxo' ? oxxo : { allowed_payment_method_types: ['card'], ...(x.plan.meses === 12 ? { payment_method_options: { card: { installments: { enabled: true } } } } : {}) }), ...regreso(x.forma),
      }))
    },
    async facturaAbierta(sub) {
      const f = await abierta(sub)
      return f?.hosted_invoice_url ? { url: f.hosted_invoice_url } : null
    },
    async pagadaAparte(sub, forma) {
      const f = await abierta(sub)
      if (!f) return null
      await stripe.invoices.update(f.id!, { metadata: { forma } })
      await stripe.invoices.pay(f.id!, { paid_out_of_band: true })
      return { referencia: f.id!, hasta: hastaDe(f)! }
    },
    async tarjeta({ cliente: customer }) {
      // La página para cambiar la tarjeta se configura sola la primera vez.
      if (!listos.has('portal'))
        listos.set('portal', stripe.billingPortal.configurations.list({ active: true, limit: 50 }).then(async (l) =>
          l.data.find((x) => x.metadata?.app === 'ubkn')?.id ?? (await stripe.billingPortal.configurations.create({
            metadata: { app: 'ubkn' }, features: { payment_method_update: { enabled: true }, invoice_history: { enabled: true } }, default_return_url: sitio,
          })).id).catch((e) => { listos.delete('portal'); throw e }))
      return url(await stripe.billingPortal.sessions.create({
        customer, configuration: (await listos.get('portal')) as string, return_url: `${sitio}/?tarjeta=lista`, flow_data: { type: 'payment_method_update' }, locale: 'es-419',
      }))
    },
    async mover(sub, fecha) {
      await stripe.subscriptions.update(sub, { trial_end: instante(fecha, '12:00').getTime() / 1000, proration_behavior: 'none' })
    },
    async cancelar(sub, si) { await stripe.subscriptions.update(sub, { cancel_at_period_end: si }) },
    async terminar(sub) {
      for (const f of (await stripe.invoices.list({ subscription: sub, status: 'open', limit: 10 })).data) await stripe.invoices.voidInvoice(f.id!)
      await stripe.subscriptions.cancel(sub)
    },
  }
}
/** Mientras no haya cuenta de Stripe, la app funciona y se cobra en recepción. */
export const sinStripe: Cobrador = Object.fromEntries(['inscribir', 'pagar', 'facturaAbierta', 'pagadaAparte', 'tarjeta', 'mover', 'cancelar', 'terminar'].map((k) =>
  [k, async () => { throw new Aviso('El pago en línea todavía no está activo. Paga en recepción.', 'sin_pagos') }])) as unknown as Cobrador

/** Lo que Stripe avisa: quién pagó, a quién no le pasó la tarjeta y qué mensualidad terminó. */
export async function atiende(c: Contexto, stripe: Stripe, e: Stripe.Event): Promise<void> {
  const una = { id: e.id, tipo: e.type }
  switch (e.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded': {
      const s = e.data.object, md = s.metadata ?? {}
      if (!md.persona || !md.plan) return // Es una compra de la tienda, no de una mensualidad.
      const pi = idDe(s.payment_intent), forma = (md.forma === 'oxxo' ? 'oxxo' : 'tarjeta') as Forma, monto = (s.amount_total ?? 0) / 100
      if (s.payment_status === 'unpaid') {
        const x = pi ? await stripe.paymentIntents.retrieve(pi) : null
        const ficha = x?.next_action?.oxxo_display_details?.hosted_voucher_url ?? null
        await conStripe(c, una, (o) => pagoPendiente(o, md.persona!, { concepto: md.tipo === 'alta' ? 'Inscripción en OXXO' : 'Mensualidad en OXXO', monto, referencia: pi ?? s.id, recibo: ficha }))
        return
      }
      if (md.tipo === 'alta') {
        const sub = idDe(s.subscription), factura = idDe(s.invoice)
        const f = factura ? await stripe.invoices.retrieve(factura) : null
        const recibo = f?.hosted_invoice_url ?? (pi ? await reciboDe(stripe, pi) : null)
        await conStripe(c, una, async (o) => {
          const vieja = await activar(o, {
            persona: md.persona!, plan: md.plan!, precio: Number(md.precio), inscripcion: Number(md.inscripcion), fundador: md.fundador === 'si', forma, grupo: md.grupo || null,
            sub, cliente: idDe(s.customer), hasta: f ? hastaDe(f) : null, referencia: factura ?? pi ?? s.id, recibo,
          })
          if (vieja) await c.cobrador.terminar(vieja)
        })
        return
      }
      const m = await c.base.tx((t) => t.una('membresias', { persona_id: md.persona! }))
      if (!m) return
      // Quien tiene tarjeta automática y pagó aparte: se cierra su factura abierta para que no se cobre otra vez.
      const f = m.stripe_subscription_id ? await c.cobrador.pagadaAparte(m.stripe_subscription_id, forma) : null
      const recibo = pi ? await reciboDe(stripe, pi) : null
      await conStripe(c, una, (o) => pagoRecibido(o, m, { monto, forma, hasta: f?.hasta ?? null, referencia: f?.referencia ?? pi ?? s.id, recibo }))
      return
    }
    case 'checkout.session.async_payment_failed': {
      const pi = idDe(e.data.object.payment_intent)
      if (pi) await conStripe(c, una, async (o) => { await pagoVencido(o, pi) })
      return
    }
    case 'invoice.paid':
    case 'invoice.payment_failed': {
      const f = e.data.object, sub = idDe(f.parent?.subscription_details?.subscription)
      // La primera factura la atiende la inscripción. Las de $0 son del mes de pausa.
      if (!sub || !f.id || f.billing_reason === 'subscription_create' || f.total === 0) return
      await conStripe(c, una, async (o) => {
        const m = await o.t.una('membresias', { stripe_subscription_id: sub })
        if (!m) return
        if (e.type === 'invoice.payment_failed') await pagoFallido(o, m, `${f.id}:${f.attempt_count}`)
        else await pagoRecibido(o, m, { monto: f.total / 100, forma: (f.metadata?.forma as Forma) ?? 'tarjeta', hasta: hastaDe(f), referencia: f.id!, recibo: f.hosted_invoice_url ?? null })
      })
      return
    }
    case 'customer.subscription.updated':
      await conStripe(c, una, (o) => cambioSub(o, e.data.object.id, e.data.object.cancel_at_period_end))
      return
    case 'customer.subscription.deleted':
      await conStripe(c, una, (o) => terminoSub(o, e.data.object.id))
      return
    case 'charge.refunded': {
      const pi = idDe(e.data.object.payment_intent)
      if (!e.data.object.refunded || !pi) return
      const x = await stripe.invoicePayments.list({ payment: { type: 'payment_intent', payment_intent: pi }, limit: 1 }), factura = idDe(x.data[0]?.invoice)
      await conStripe(c, una, async (o) => { await pagoDevuelto(o, pi); if (factura) await pagoDevuelto(o, factura) })
    }
  }
}
async function reciboDe(stripe: Stripe, pi: string) {
  const x = await stripe.paymentIntents.retrieve(pi, { expand: ['latest_charge'] })
  return typeof x.latest_charge === 'object' ? x.latest_charge?.receipt_url ?? null : null
}
export const EVENTOS_STRIPE = [
  'checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed', 'invoice.paid', 'invoice.payment_failed',
  'customer.subscription.updated', 'customer.subscription.deleted', 'charge.refunded',
] as const
