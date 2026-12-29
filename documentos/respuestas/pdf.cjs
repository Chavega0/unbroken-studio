// Arma el PDF de las respuestas a partir de «notas/Respuestas para el lanzamiento.md».
// Uso, desde esta carpeta: node pdf.cjs
// Necesita Playwright y las dependencias de `app` instaladas, de donde toma las letras.
const { readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')

const RAIZ = join(__dirname, '..', '..')
const PAGINA = 'https://0d72ca71-04e2-4364-b1dc-53085c040b01.app.clientclub.net'
const SALIDA = join(__dirname, 'Unbroken Studio, respuestas para el lanzamiento.pdf')

const nota = readFileSync(join(RAIZ, 'notas', 'Respuestas para el lanzamiento.md'), 'utf8')
const letra = (n) => `data:font/woff2;base64,${readFileSync(join(RAIZ, 'app/node_modules/@fontsource-variable', n, 'files', `${n}-latin-wght-normal.woff2`)).toString('base64')}`
const logo = readFileSync(join(RAIZ, 'app/marca/logo.svg'), 'utf8')

const limpia = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const linea = (t) => limpia(t)
  .replace(/\*\*(Propuesta|Falta):\*\*/g, (_, x) => `<span class="${x === 'Falta' ? 'falta' : 'propuesta'}">${x}</span>`)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[(.+?)\]\((.+?)\)/g, (_, t, a) => `<a href="${a.startsWith('http') ? a : PAGINA}">${t}</a>`)
  .replace(/(\$?\d[\d,:]*) (am|pm|HITs|HITS|Kids|al)\b/g, '$1&nbsp;$2')

/** Párrafos, listas y tablas: lo único que usa la nota. */
function bloques(texto) {
  return texto.trim().split(/\n{2,}/).map((b) => {
    if (b.startsWith('- ')) return `<ul>${b.split('\n').map((x) => `<li>${linea(x.slice(2))}</li>`).join('')}</ul>`
    if (b.startsWith('|')) {
      const [cabeza, , ...filas] = b.split('\n').map((x) => x.slice(1, -1).split('|').map((c) => c.trim()))
      return `<table><thead><tr>${cabeza.map((c) => `<th>${linea(c)}</th>`).join('')}</tr></thead><tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${linea(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
    }
    return `<p>${linea(b)}</p>`
  }).join('')
}

const [inicio, ...partes] = nota.split(/^## /m)
const titulo = inicio.match(/^# (.+)$/m)[1]
const bajo = inicio.replace(/^# .+$/m, '').trim()
const secciones = partes.map((p) => { const i = p.indexOf('\n'); return { nombre: p.slice(0, i).trim(), texto: p.slice(i + 1).trim() } })

/** Una sección con preguntas: lo que va antes de la primera y luego cada respuesta con su número. */
function respuestas({ nombre, texto }) {
  const resto = texto.split(/^(?=\*\*\d+\. )/m), antes = /^\*\*\d+\. /.test(resto[0]) ? '' : resto.shift()
  const filas = resto.map((r) => {
    const [, n, tema, cuerpo] = r.match(/^\*\*(\d+)\. (.+?)\.\*\*\s*([\s\S]*)$/)
    return `<article><b>${n}</b><div><h3>${linea(tema)}</h3>${bloques(cuerpo)}</div></article>`
  })
  return `<section><h2>${linea(nombre)}</h2>${antes ? bloques(antes) : ''}${filas.join('')}</section>`
}

// La nota tiene que traer las 70, en orden, y la lista final tiene que nombrar justo las que dicen «Falta».
const items = [...nota.matchAll(/^\*\*(\d+)\. [^\n]*(?:\n(?!\*\*\d+\. |## )[^\n]*)*/gm)].map((m) => ({ n: Number(m[1]), t: m[0] }))
const faltan = items.filter((x) => x.t.includes('**Falta:**')).map((x) => x.n)
const proponen = items.filter((x) => !x.t.includes('**Falta:**') && x.t.includes('**Propuesta:**')).map((x) => x.n)
const reparto = [...secciones.at(-1).texto.matchAll(/^- .*\((.+)\)\.$/gm)].flatMap(([, x]) => {
  const n = x.match(/\d+/g).map(Number)
  return / a /.test(x) ? Array.from({ length: n[1] - n[0] + 1 }, (_, i) => n[0] + i) : n
}).sort((a, b) => a - b)
if (items.length !== 70 || items.some((x, i) => x.n !== i + 1)) throw new Error(`No están las 70 en orden: ${items.map((x) => x.n)}`)
if (String(reparto) !== String(faltan)) throw new Error(`La lista final no coincide.\nFaltan: ${faltan}\nLista: ${reparto}`)

const [leer, tenemos, ...temas] = secciones
const quien = temas.pop()
const html = `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><title>${titulo} | Unbroken Studio</title><style>
@font-face { font-family: Montserrat; src: url(${letra('montserrat')}) format('woff2'); font-weight: 100 900 }
@font-face { font-family: Inter; src: url(${letra('inter')}) format('woff2'); font-weight: 100 900 }
@page { size: 148mm 210mm; margin: 14mm 13mm 17mm;
  @bottom-left { content: 'Unbroken Studio'; font: 500 7.5pt Inter; color: #555 }
  @bottom-right { content: counter(page); font: 600 7.5pt Inter; color: #161616 } }
@page :first { margin: 0; @bottom-left { content: none } @bottom-right { content: none } }
* { box-sizing: border-box; margin: 0; padding: 0; print-color-adjust: exact }
body { font: 400 9.6pt/1.5 Inter; color: #161616 }
.uno { width: 148mm; height: 210mm; break-after: page; display: flex; flex-direction: column }
.portada { background: #161616; color: #fff; padding: 15mm 13mm 11mm; margin-right: -1mm }
.portada svg { display: block; width: 34mm; height: auto }
h1 { font: 800 25pt/1.08 Montserrat; letter-spacing: -.02em; margin-top: 14mm; text-wrap: balance }
.portada p { color: #cfcfcf; margin-top: 3mm }
.abajo { padding: 9mm 13mm; display: grid; gap: 7mm }
.abajo h2 { font-size: 12.5pt; margin: 0 0 2.5mm; border: 0; padding: 0 }
.abajo ul { padding: 0; list-style: none; display: grid; gap: 1.7mm; margin: 0 }
.tenemos li { padding-left: 4mm; position: relative }
.tenemos li::before { content: ''; position: absolute; left: 0; top: .62em; width: 1.4mm; height: 1.4mm; background: #161616 }
section + section { margin-top: 9mm }
h2 { font: 800 15pt/1.2 Montserrat; letter-spacing: -.01em; margin-bottom: 4mm; break-after: avoid }
article { display: grid; grid-template-columns: 9.5mm 1fr; border-top: .6pt solid #cfcfcf; padding: 2.7mm 0 3mm; break-inside: avoid }
article > b { font: 800 9.6pt/1.5 Montserrat }
h3 { font: 600 9.6pt/1.5 Inter; break-after: avoid }
article p, article ul { margin-top: .6mm }
ul { padding-left: 4mm }
li + li { margin-top: .5mm }
a { color: inherit; font-weight: 600; text-underline-offset: 2pt }
.propuesta, .falta { display: inline-block; font: 600 7.4pt/1 Inter; border: .7pt solid #161616; border-radius: 2.4pt; padding: 1.7pt 3.6pt; margin-right: 1.2pt; vertical-align: .6pt }
.falta { background: #161616; color: #fff }
table { width: 100%; border-collapse: collapse; font-size: 8.6pt; line-height: 1.4; margin: 1.5mm 0 4mm; break-inside: avoid }
article table { margin: 2mm 0 0 }
article td:not(:nth-child(3)) { white-space: nowrap }
th { text-align: left; font-weight: 600; border-bottom: 1pt solid #161616; padding: 0 2.4mm 1.4mm 0; vertical-align: bottom }
td { border-bottom: .6pt solid #cfcfcf; padding: 1.5mm 2.4mm 1.5mm 0; vertical-align: top }
td:first-child { font-weight: 600 }
.precios td:nth-child(-n+2) { white-space: nowrap }
.precios td, .precios th { padding-right: 3.4mm }
.precios td:last-child, .precios th:last-child { padding-right: 0 }
.quien { break-inside: avoid }
.quien p { margin-top: 3.4mm }
.quien ul { margin-top: 1mm }
</style></head><body>
<div class="uno"><header class="portada">${logo}<h1>${titulo}</h1><p>${linea(bajo)}</p></header>
<div class="abajo"><div><h2>${leer.nombre}</h2>${bloques(leer.texto)}</div><div class="tenemos"><h2>${tenemos.nombre}</h2>${bloques(tenemos.texto)}</div></div></div>
${temas.map(respuestas).join('').replace('<table>', '<table class="precios">')}
<section class="quien"><h2>${quien.nombre}</h2>${bloques(quien.texto)}</section>
</body></html>`

;(async () => {
  const { chromium } = require('playwright')
  const b = await chromium.launch(), p = await b.newPage()
  await p.setContent(html, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.pdf({ path: SALIDA, printBackground: true, preferCSSPageSize: true, tagged: true, outline: true })
  await b.close()
  if (process.argv[2]) writeFileSync(process.argv[2], html)
  console.log(`70 respuestas: ${70 - faltan.length - proponen.length} cerradas, ${proponen.length} propuestas, ${faltan.length} con algo que falta.`)
  console.log('Cerradas:', items.map((x) => x.n).filter((n) => !faltan.includes(n) && !proponen.includes(n)).join(', '))
})()
