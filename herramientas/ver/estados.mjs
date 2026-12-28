// Los casos que no salen en el recorrido normal: tarjeta que no pasa, pausa, baja, sin carta, sin plan, Kids con plan…
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { abre, lanza } from './recorre.mjs'
const R = new URL('./estados/dist/', import.meta.url).pathname, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' }
const s = createServer(async (q, r) => { const p = q.url.split('?')[0]; try { const b = await readFile(join(R, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': T[extname(p === '/' ? 'x.html' : p)] ?? 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() } }); await new Promise((o) => s.listen(0, '127.0.0.1', o))
const url = `http://127.0.0.1:${s.address().port}/`, b = await lanza()
const CASOS = {
  'tarjeta-1': [({ f, sofia }) => { f.suscripciones[0].status = 'past_due'; f.suscripciones[0].subscriptionSnapshot.current_period_end = Date.parse('2027-02-06T14:30:00Z') / 1000; f.transacciones.pop(); f.transacciones.push({ ...f.transacciones[0], _id: 't9', amount: 1799, status: 'failed', createdAt: '2027-02-06T14:30:00Z', updatedAt: '2027-02-06T14:30:00Z', fulfilledAt: null }) }, ['inicio', 'pagos']],
  'tarjeta-2': [({ f, sofia }) => { f.suscripciones[0].status = 'past_due'; f.suscripciones[0].subscriptionSnapshot.current_period_end = Date.parse('2027-02-01T14:30:00Z') / 1000; f.transacciones.pop(); f.transacciones[0].createdAt = f.transacciones[0].fulfilledAt = '2027-01-01T14:30:00Z'; f.transacciones.push({ ...f.transacciones[0], _id: 't9', amount: 1799, status: 'failed', createdAt: '2027-02-01T14:30:00Z', updatedAt: '2027-02-01T14:30:00Z', fulfilledAt: null }) }, ['inicio', 'clases', 'pagos']],
  pausa: [({ f, sofia }) => { f.pon(sofia, { pausa: '2027-03-01' }) }, ['inicio', 'clases', 'pagos']],
  baja: [({ f, sofia }) => { f.suscripciones[0].status = 'canceled'; f.pon(sofia, { cancelo: '2027-01-20' }); f.transacciones.pop(); for (const c of [...f.citas.values()]) if (c.contactId === sofia && c.appointmentStatus === 'confirmed') f.citas.delete(c.id) }, ['inicio', 'clases', 'pagos']],
  nada: [({ f, sofia }) => { f.pon(sofia, { carta: null, respuesta: null, cartaFecha: null, dias: null, hora: null, diasDesde: null, desde: '2027-02-06' }); for (const c of [...f.citas.values()]) if (c.contactId === sofia) f.citas.delete(c.id); f.transacciones.shift() }, ['inicio', 'clases', 'hits', 'carta', 'cuenta']],
  garantia: [({ f, sofia, cita }) => { for (const c of [...f.citas.values()]) if (c.contactId === sofia) f.citas.delete(c.id); for (const d of ['20', '22', '25', '27', '29']) cita(sofia, '2027-01-' + d, '07:00', 'showed'); for (const d of ['01', '03', '05']) cita(sofia, '2027-02-' + d, '07:00', 'showed'); f.pon(sofia, { desde: '2027-01-20', pagado: '2027-02-20' }) }, ['inicio', 'pagos']],
  cinco: [({ f, sofia, cita }) => { for (const d of ['2027-02-08', '2027-02-09']) cita(sofia, d, '07:00', 'showed'); f.pon(sofia, { extra: 900 }) }, ['inicio', 'hits']],
  faltas: [({ f, sofia, cita }) => { f.pon(sofia, { plan: 'Élite' }); f.suscripciones.length = 0; f.transacciones.length = 0; f.transacciones.push({ _id: 'e1', altId: 'ejemplo', altType: 'location', contactId: sofia, amount: 17999, currency: 'MXN', status: 'succeeded', entitySourceType: 'payment_link', entitySourceName: 'Élite', paymentMethod: { card: { brand: 'visa', last4: '4242' } }, createdAt: '2026-02-12T14:30:00Z', updatedAt: '2026-02-12T14:30:00Z', fulfilledAt: '2026-02-12T14:30:00Z' }) }, ['inicio', 'pagos']],
  'no-llego': [({ f, sofia, cita }) => { f.pon(sofia, { privacidad: '2027-02-01', meta: 'Aprender la técnica', plan: null, desde: null, carta: null, respuesta: null, dias: null }); f.suscripciones.length = 0; f.transacciones.length = 0; for (const c of [...f.citas.values()]) if (c.contactId === sofia) f.citas.delete(c.id); cita(sofia, '2027-02-08', '07:00', 'noshow') }, ['inicio']],
  kids: [({ f, sofia, cita, persona }) => { const k = persona({ firstName: 'Leo', lastName: 'Ramírez', tags: ['app-kids'] }); f.pon(k, { titular: sofia, nacimiento: '2017-05-03', plan: 'Kids', desde: '2027-01-06', privacidad: '2027-01-06', talla: '10', dias: 'lunes, miércoles', hora: '5:00 pm', diasDesde: '2027-01-06' }); f.pon(sofia, { familia: `Leo Ramírez (${k})` }); for (const d of ['2027-01-11', '2027-01-13', '2027-02-08']) cita(k, d, '17:00', 'showed', 'calKids0000001'); f.suscripciones.push({ ...f.suscripciones[0], _id: 's2', amount: 1299, entitySourceName: 'Kids' }); f.transacciones.push({ ...f.transacciones[1], _id: 't7', amount: 1299, entitySourceName: 'Kids' }) }, ['kid:inicio', 'kid:clases', 'kid:hits', 'kid:carta', 'kid:pagos', 'kid:cuenta']],
}
const malas = []
await Promise.all(Object.entries(CASOS).map(async ([n, [cambia, donde]]) => {
  const { p, fallas } = await abre(b, 'about:blank', { hash: '' })
  await p.addInitScript(`globalThis.__cambia = ${cambia.toString()}`)
  try {
    await p.goto(url + '#ejemplo'); await p.locator('h1').first().waitFor({ timeout: 8000 }); await p.waitForTimeout(500)
    for (const [i, d] of donde.entries()) {
      const [quien, que] = d.includes(':') ? d.split(':') : ['', d]
      if (quien && i === 0) { await p.locator('.familia').getByText('Leo').click({ timeout: 4000 }); await p.waitForTimeout(500) }
      if (que === 'cuenta') await p.getByRole('button', { name: 'Mi cuenta' }).click({ timeout: 4000 }); else if (await p.locator('.menu').count()) await p.locator('.menu').getByText({ inicio: 'Inicio', clases: 'Clases', hits: 'HITs', carta: 'Carta', pagos: 'Pagos' }[que], { exact: true }).click({ timeout: 4000 })
      await p.waitForTimeout(450); await p.screenshot({ path: `e-${n}-${i}-${que}.png`, animations: 'disabled', fullPage: false })
    }
  } catch (e) { malas.push(n + ': ' + e.message.split('\n')[0]); await p.screenshot({ path: `e-${n}-zz.png` }) }
  malas.push(...fallas.map((x) => n + ': ' + x))
}))
console.log(malas.join('\n') || 'sin errores'); await b.close(); s.close()
