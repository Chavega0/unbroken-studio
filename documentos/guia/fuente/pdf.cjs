// Imprime la guía en PDF tamaño carta. Uso, desde esta carpeta: python3 armar.py && node pdf.cjs
// Necesita Playwright, las dependencias de `app` instaladas, de donde toma las letras, y pypdf, que dice en qué página cae cada sección.
const { chromium } = require('playwright')
const { execFileSync } = require('node:child_process')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

const ESCALA = 0.78
const SALIDA = process.argv[2] ?? join(__dirname, '..', 'Guía para construir Unbroken.pdf')
const letra = (n) => readFileSync(join(__dirname, '../../../app/node_modules/@fontsource-variable', n, 'files', `${n}-latin-wght-normal.woff2`))
const css = (n) => `@font-face{font-family:'${n}';font-weight:100 900;font-display:block;src:url(https://fonts.gstatic.com/${n.toLowerCase()}.woff2) format('woff2')}`

;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(816 / ESCALA), height: Math.round(1056 / ESCALA) }, reducedMotion: 'reduce' })
  await p.route(/fonts\.googleapis\.com/, (r) => r.fulfill({ contentType: 'text/css', body: css('Inter') + css('Montserrat') }))
  await p.route(/fonts\.gstatic\.com/, (r) => r.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: letra(r.request().url().includes('montserrat') ? 'montserrat' : 'inter') }))
  await p.goto('file://' + join(__dirname, '..', 'index.html'))
  await p.emulateMedia({ media: 'print' })
  await p.evaluate(async (alto) => {
    document.documentElement.style.setProperty('--hoja', alto + 'px')
    for (const d of document.querySelectorAll('details')) d.open = true
    for (const i of document.images) i.loading = 'eager'
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
  }, Math.floor(1056 / ESCALA))
  // Una tabla corta no se parte entre dos páginas.
  await p.evaluate(() => { for (const x of document.querySelectorAll('.tabla')) if (x.getBoundingClientRect().height < 300) x.style.breakInside = 'avoid' })
  const imprime = () => p.pdf({ path: SALIDA, printBackground: true, preferCSSPageSize: true, scale: ESCALA, outline: true, tagged: true })
  // Se imprime dos veces: la primera dice la página de cada sección y la segunda la pone en el índice.
  await imprime()
  const donde = JSON.parse(execFileSync('python3', ['-c', 'import sys,json;from pypdf import PdfReader;r=PdfReader(sys.argv[1]);print(json.dumps({k[1:]:r.get_destination_page_number(v)+1 for k,v in r.named_destinations.items()}))', SALIDA], { encoding: 'utf8' }))
  await p.evaluate((d) => { for (const a of document.querySelectorAll('.indice-m a')) a.dataset.p = d[a.getAttribute('href').slice(1)] ?? '' }, donde)
  await imprime()
  await b.close()
})()
