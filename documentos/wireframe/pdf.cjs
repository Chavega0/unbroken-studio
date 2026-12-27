// Ajusta cada hoja a una página carta horizontal y la imprime. Uso: node pdf.cjs entrada.html salida.pdf
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 1112 } })
  await p.emulateMedia({ media: 'print' }); await p.goto('file://' + process.argv[2]); await p.evaluate(() => document.fonts.ready)
  console.log(JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('.pag')].map((s) => {
    const c = s.querySelector('.c'), h = c.firstElementChild; let z = 1
    const alto = () => h.getBoundingClientRect().height
    if (alto() > 1130) while (alto() > 1112 && z > .7) { z = Math.round((z - .005) * 1000) / 1000; c.style.zoom = z; h.style.maxWidth = 'none' }
    return [s.id, Math.round(alto()), z, h.scrollWidth > h.clientWidth + 1 ? 'SE SALE' : 'bien', [...s.querySelectorAll('a[href^="#"]')].filter((a) => !document.querySelector(a.getAttribute('href'))).length]
  }))))
  await p.pdf({ path: process.argv[3], width: '11in', height: '8.5in', scale: 1056 / 1440, printBackground: true, preferCSSPageSize: true, tagged: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } })
  await b.close()
})()
