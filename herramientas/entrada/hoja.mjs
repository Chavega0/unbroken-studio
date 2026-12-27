// La hoja de recepción con el código para registrar la llegada, lista para imprimir en tamaño carta.
// Lee el código de Go High Level, «App Código de entrada». La hoja se guarda fuera del proyecto, que es público.
// Antes, en app: npm i --no-save qrcode-generator
// Uso: GHL_TOKEN=proxy-injected GHL_LOCATION_ID=<Location ID> NODE_USE_ENV_PROXY=1 node hoja.mjs /ruta/hoja.pdf
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { VALORES } from '../../app/compartido/campos.ts'
import { crearGhl } from '../../app/servidor/ghl.ts'

const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright'), delProyecto = createRequire(new URL('../../app/', import.meta.url)), aqui = (x) => new URL('../../app/' + x, import.meta.url).pathname
const { GHL_TOKEN: token, GHL_LOCATION_ID: lugar } = process.env, a = process.argv[2] && resolve(process.argv[2])
if (!token || !lugar || !a?.endsWith('.pdf')) { console.error('Faltan GHL_TOKEN, GHL_LOCATION_ID o la ruta del PDF.'); process.exit(1) }
if (a.startsWith(aqui('..'))) { console.error('Guarda la hoja fuera del proyecto: es público y la hoja lleva el código.'); process.exit(1) }

const codigo = (await crearGhl({ token, lugar }).valores()).find((v) => v.name === VALORES.codigo)?.value?.trim()
if (!codigo) { console.error(`Falta escribir «${VALORES.codigo}» en Go High Level, Settings, Custom Values.`); process.exit(1) }

const qr = delProyecto('qrcode-generator')(0, 'Q'); qr.addData(codigo); qr.make()
const n = qr.getModuleCount(), cuadros = Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)]).filter(([x, y]) => qr.isDark(y, x)).map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')
const letra = (f, m) => `@font-face{font-family:${f};font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(aqui(`node_modules/@fontsource-variable/${m}/files/${m}-latin-wght-normal.woff2`)).toString('base64')}) format('woff2')}`
const html = `<!doctype html><html lang="es-MX"><meta charset="utf-8"><title>Registra tu llegada</title><style>${letra('Montserrat', 'montserrat')}${letra('Inter', 'inter')}
@page{size:letter;margin:0}*{margin:0;box-sizing:border-box}body{width:8.5in;height:11in;padding:.62in .8in;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#161616;font-family:Inter;text-align:center;-webkit-print-color-adjust:exact}
.logo svg{height:.78in;width:auto;display:block}.logo svg *{fill:#161616}h1{font:800 45pt/1.05 Montserrat;letter-spacing:-.02em}.qr{width:4.3in;height:4.3in;display:block}.o{font-size:14pt;color:#555;margin-bottom:.06in}.codigo{font:800 32pt/1 Montserrat;letter-spacing:.05em}
ol{list-style:none;padding:.26in 0 0;border-top:1px solid #cfcfcf;width:100%;display:flex;justify-content:space-between;gap:.3in}li{flex:1;font-size:13pt;line-height:1.35}li b{display:block;font:800 21pt/1.2 Montserrat}
.pie{display:flex;align-items:center;gap:.1in;font-size:13pt;font-weight:600}.pie svg{width:.24in;height:.24in}</style>
<div class="logo">${readFileSync(aqui('marca/logo.svg'), 'utf8').replace(/<\?xml.*?\?>/, '')}</div><h1>Registra tu llegada</h1>
<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><path d="${cuadros}" fill="#161616"/></svg><div><p class="o">Si no lo puedes escanear, escribe:</p><p class="codigo">${codigo}</p></div>
<ol><li><b>1</b>Abre la app Unbroken</li><li><b>2</b>Toca «Registrar mi llegada»</li><li><b>3</b>Escanea el cuadro</li></ol>
<p class="pie"><svg viewBox="0 0 24 24"><path fill="#c4122f" d="M12 21s-8.5-5.3-8.5-11.4A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 8.5 3C20.5 15.7 12 21 12 21z"/></svg>Cada clase suma 12 HITs y llena un corazón.</p></html>`
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 816, height: 1056 }, deviceScaleFactor: 2 })
await p.setContent(html); await p.evaluate(() => document.fonts.ready)
const cabe = await p.evaluate(() => document.documentElement.scrollHeight <= 1056 && document.documentElement.scrollWidth <= 816)
// La hoja se lee con el mismo lector que usa la app antes de darla por buena.
const foto = await p.screenshot(), leido = await (async () => {
  await p.addScriptTag({ path: delProyecto.resolve('jsqr') })
  return p.evaluate(async (x) => { const i = new Image(); i.src = 'data:image/png;base64,' + x; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data ?? null }, foto.toString('base64'))
})()
await p.pdf({ path: a, width: '8.5in', height: '11in', printBackground: true, pageRanges: '1' }); await b.close()
if (!cabe || leido !== codigo) { console.error(!cabe ? 'La hoja no cabe en una página.' : 'El cuadro no se pudo leer.'); process.exit(1) }
console.log(`Lista: ${a}. El cuadro se lee bien.`)
