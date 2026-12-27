// La app acostada, en un celular plegable abierto y en una tableta. Uso, desde una carpeta vacía: node anchas.mjs   (antes, en app: npx vite build)
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright'), dist = new URL('../../app/dist', import.meta.url).pathname
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' }
const s = createServer((q, r) => { const p = q.url.split('?')[0]; try { const x = readFileSync(dist + (p === '/' ? '/index.html' : p)); r.writeHead(200, { 'content-type': T[p === '/' ? 'html' : p.split('.').at(-1)] ?? 'application/octet-stream' }); r.end(x) } catch { r.writeHead(404); r.end() } }).listen(4320)
const b = await chromium.launch(), malas = []
await Promise.all(Object.entries({ acostado: [844, 390], plegable: [673, 841], abierto: [882, 1104], tableta: [1280, 800] }).map(async ([n, [width, height]]) => {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'es-MX', timezoneId: 'America/Mexico_City' }), p = await c.newPage()
  p.setDefaultTimeout(8000); p.on('pageerror', (e) => malas.push(n + ': ' + e.message))
  let i = 0
  const foto = async (q) => {
    await p.waitForTimeout(350); await p.screenshot({ path: `a-${n}-${String(++i).padStart(2, '0')}-${q}.png` })
    const mal = await p.evaluate(() => { const W = innerWidth, l = []; if (document.documentElement.scrollWidth > W) l.push('se sale de lado'); for (const x of document.querySelectorAll('button,a,h1,h2,p')) { const r = x.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && (r.left < -1 || r.right > W + 1) && !x.closest('.dias')) l.push(x.textContent.slice(0, 40)) } return l })
    if (mal.length) malas.push(`${n} ${q}: ${mal.join(' | ')}`)
  }
  const boton = (t) => p.getByRole('button', { name: t }).first(), menu = (t) => p.locator('.menu').getByText(t, { exact: true }).click()
  await p.goto('http://localhost:4320'); await p.getByText('Crear mi cuenta').waitFor(); await foto('inicio')
  await boton('Crear mi cuenta').click(); await p.getByLabel('Tu nombre').waitFor(); await foto('cuenta')
  await p.reload(); await boton('Ver un ejemplo').click(); await foto('ejemplo'); await boton(/Sofía/).click(); await p.locator('.menu').waitFor(); await foto('sofia')
  for (const t of ['Clases', 'HITs', 'Carta', 'Pagos']) { await menu(t); await foto(t.toLowerCase()) }
  await c.close()
}))
await b.close(); s.close(); console.log(malas.length ? malas.join('\n') : 'todo bien')
