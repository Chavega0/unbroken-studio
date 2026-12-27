import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright')
const RAIZ = new URL('../../app/dist/', import.meta.url).pathname, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
export const sirve = () => new Promise((ok) => { const s = createServer(async (q, r) => { const p = q.url.split('?')[0]; try { const b = await readFile(join(RAIZ, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': T[extname(p === '/' ? 'x.html' : p)] ?? 'application/octet-stream' }); r.end(b) } catch { r.writeHead(404); r.end() } }).listen(0, '127.0.0.1', () => ok({ s, url: `http://127.0.0.1:${s.address().port}/` })) })
export async function abre(b, url, { ancho = 390, alto = 844, hash = '#ejemplo', letra = 0, escala = 1, mas = {} } = {}) {
  const c = await b.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: escala, hasTouch: true, isMobile: true, locale: 'es-MX', timezoneId: 'America/Mexico_City', permissions: ['camera', 'microphone'], ...mas })
  const p = await c.newPage(), fallas = []
  p.on('pageerror', (e) => fallas.push('pageerror ' + e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) fallas.push(m.type() + ' ' + m.text()) })
  if (letra) await p.addInitScript((n) => { document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = n + 'px' }) }, letra)
  await p.goto(url + hash); await p.evaluate(() => document.fonts.ready)
  return { c, p, fallas }
}
export const lanza = () => chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] })
