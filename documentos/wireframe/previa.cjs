// Mide el alto de cada hoja y toma una foto. Uso: node previa.cjs ancho foto|mide hoja...
const { chromium } = require('playwright'), fs = require('node:fs')
const [, , ancho, modo, ...hojas] = process.argv, R = __dirname
;(async () => {
  const b = await chromium.launch(), r = {}
  await Promise.all(hojas.map(async (h) => {
    const t = fs.readFileSync(`${R}/project/${h}.dc.html`, 'utf8')
    const cuerpo = /<\/helmet>([\s\S]*?)<\/x-dc>/.exec(t)[1], estilo = /<style>([\s\S]*?)<\/style>/.exec(t)[1]
    const p = await b.newPage({ viewport: { width: +ancho, height: +ancho < 500 ? 844 : 900 }, deviceScaleFactor: 1 })
    await p.setContent(`<!doctype html><html lang="es"><meta charset="utf-8"><style>${estilo}</style><body>${cuerpo}</body></html>`)
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150)
    r[h] = await p.evaluate(() => {
      const w = document.documentElement.clientWidth, fuera = []
      for (const e of document.querySelectorAll('body *')) { const c = e.getBoundingClientRect(); if (c.width && c.right > w + 1 && !e.closest('[style*="overflow-x: auto"]')) fuera.push(e.tagName + ':' + (e.textContent || '').trim().slice(0, 30)) }
      const chico = [...document.querySelectorAll('body *')].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).length
      return { alto: document.body.firstElementChild.getBoundingClientRect().height, ancho: document.documentElement.scrollWidth, fuera: fuera.slice(0, 4), chico, corridas: [...document.querySelectorAll('[style*="overflow-x: auto"]')].filter((e) => e.scrollWidth > e.clientWidth + 1).length }
    })
    if (modo === 'foto') await p.screenshot({ path: `${R}/fotos/${h}-${ancho}.png`, fullPage: true })
    await p.close()
  }))
  console.log(JSON.stringify(r, null, 1)); await b.close()
})()
