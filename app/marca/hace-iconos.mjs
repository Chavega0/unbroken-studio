// Dibuja los iconos de la app desde icono.svg. Uso: node hace-iconos.mjs   (necesita Playwright)
// Los de 180, 192 y 512 son para abrirla en el navegador. El de 1024 es el que piden las tiendas: cuadrado, sin transparencia y sin orillas redondas.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire('/opt/node24/lib/node_modules/')('playwright'), aqui = (x) => new URL(x, import.meta.url).pathname
const svg = readFileSync(aqui('icono.svg'), 'utf8'), b = await chromium.launch(), p = await b.newPage()
mkdirSync(aqui('../public'), { recursive: true })
copyFileSync(aqui('icono.svg'), aqui('../public/icono.svg'))
for (const [n, a] of [[180, '../public/icono-180.png'], [192, '../public/icono-192.png'], [512, '../public/icono-512.png'], [1024, 'icono-1024.png']]) {
  await p.setViewportSize({ width: n, height: n })
  await p.setContent(`<style>*{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${svg}`)
  await p.screenshot({ path: aqui(a) })
}
await b.close()
