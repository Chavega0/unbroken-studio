// Las imágenes que piden App Store y Google Play, tomadas de la app con los datos de ejemplo. Quedan en app/tiendas.
// La pantalla de pagos no va: Apple pide que las imágenes no lleven precios.
// Antes, en app: npx vite build -c ../herramientas/ver/estados/vite.config.mjs      Uso: node imagenes.mjs
import { mkdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright'), aqui = (x) => new URL(x, import.meta.url).pathname
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml' }
const s = createServer((q, r) => { const p = q.url.split('?')[0]; try { const b = readFileSync(aqui('../ver/estados/dist') + (p === '/' ? '/index.html' : p)); r.writeHead(200, { 'content-type': T[p === '/' ? 'html' : p.split('.').at(-1)] ?? 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() } }).listen(4330)
const fuente = (x) => readFileSync(aqui(`../../app/node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2`)).toString('base64'), logo = readFileSync(aqui('../../app/marca/logo.svg'), 'utf8')
const LETRA = `@font-face{font-family:M;font-weight:100 900;src:url(data:font/woff2;base64,${fuente()}) format('woff2')}*{margin:0;box-sizing:border-box}body{background:#161616;color:#fff;font-family:M;font-weight:800;letter-spacing:-.02em}`
// Jueves en la tarde: tres clases en la semana y otra ya apartada para mañana.
const semana = ({ f, sofia, cita }) => { for (const c of [...f.citas.values()]) if (c.contactId === sofia && c.appointmentStatus === 'confirmed') f.citas.delete(c.id); for (const d of ['2027-02-08', '2027-02-09', '2027-02-10']) cita(sofia, d, '07:00', 'showed'); cita(sofia, '2027-02-12', '07:00', 'confirmed') }
const CUADROS = [
  ['inicio', 'Hoy le ganas<br>al de ayer', async () => {}],
  ['clases', 'Aparta tu clase<br>en un toque', async (p) => { await menu(p, 'Clases'); await p.locator('.dias button').nth(1).click() }],
  ['llegada', 'Cada clase<br>suma 12 HITs', async (p) => { await p.getByRole('button', { name: 'Registrar mi llegada' }).click(); await p.getByRole('button', { name: 'Ver cómo se registra' }).click(); await p.locator('.llegaste').waitFor(); await p.waitForTimeout(900) }],
  ['hits', 'Junta HITs<br>y gana premios', async (p) => { await menu(p, 'HITs') }],
  ['carta', 'Escríbele a quien<br>vas a ser', async (p) => { await menu(p, 'Carta') }],
]
const menu = (p, t) => p.locator('.menu').getByText(t, { exact: true }).click()
const b = await chromium.launch(), malas = []
/** Ancho y alto en puntos; cada punto son tres pixeles. Apple pide el mediano (1206 × 2622) y uno grande (1320 × 2868); Google, al menos dos de 1080 × 1920. */
const TIENDAS = { 'iphone-mediano': { W: 402, H: 874, letra: 38, arriba: 56, cel: [390, 800], cabe: 342 }, 'iphone-grande': { W: 440, H: 956, letra: 42, arriba: 62, cel: [390, 800], cabe: 374 }, android: { W: 360, H: 640, letra: 31, arriba: 36, cel: [390, 690], cabe: 292 } }
await Promise.all(Object.entries(TIENDAS).flatMap(([t, m]) => { mkdirSync(aqui(`../../app/tiendas/${t}`), { recursive: true }); return CUADROS.map(async ([n, titulo, ve], i) => {
  const c = await b.newContext({ viewport: { width: m.cel[0], height: m.cel[1] }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: 'es-MX', timezoneId: 'America/Mexico_City' }), p = await c.newPage()
  try {
    await p.addInitScript(`globalThis.__hoy = Date.parse('2027-02-12T00:20:00Z'); globalThis.__cambia = ${semana.toString()}`)
    await p.goto('http://localhost:4330/#ejemplo'); await p.locator('.menu').waitFor({ timeout: 10000 }); await p.addStyleTag({ content: '.banda,.avisos{display:none!important}' })
    await ve(p); await p.waitForTimeout(500)
    const foto = (await p.screenshot({ animations: 'disabled' })).toString('base64'), q = await b.newPage({ viewport: { width: m.W, height: m.H }, deviceScaleFactor: 3 })
    await q.setContent(`<style>${LETRA}h1{font-size:${m.letra}px;line-height:1.08;text-align:center;padding:${m.arriba}px 12px 0;text-wrap:balance}img{display:block;width:${m.cabe}px;margin:${Math.round(m.arriba * 0.62)}px auto 0;border-radius:34px;border:1px solid #4a4a4a}body{height:${m.H}px;overflow:hidden}</style><h1>${titulo}</h1><img src="data:image/png;base64,${foto}">`)
    await q.evaluate(() => document.fonts.ready); await q.locator('img').evaluate((x) => x.decode())
    const h = await q.locator('h1').evaluate((x) => [x.scrollWidth > x.clientWidth, x.getBoundingClientRect().height]); if (h[0] || h[1] > m.letra * 2.3 + m.arriba) malas.push(`${t} ${n}: el título no cabe en dos renglones`)
    await q.screenshot({ path: aqui(`../../app/tiendas/${t}/${i + 1}-${n}.png`) }); await q.close()
  } catch (e) { malas.push(`${t} ${n}: ${e.message.split('\n')[0]}`) }
  await c.close()
}) }))
const g = await b.newPage({ viewport: { width: 1024, height: 500 } })
await g.setContent(`<style>${LETRA}body{height:500px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:44px}svg{width:380px;height:auto}h1{font-size:54px;line-height:1}</style>${logo}<h1>Hoy le ganas al de ayer</h1>`)
await g.evaluate(() => document.fonts.ready); await g.screenshot({ path: aqui('../../app/tiendas/android/portada.png') })
await b.close(); s.close(); console.log(malas.join('\n') || 'todo bien')
