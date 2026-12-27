// Revisa que lo de cada celular quepa en su pantalla. Uso: node cabe.cjs hoja...
const { chromium } = require('playwright'), fs = require('node:fs')
;(async () => {
  const b = await chromium.launch(), r = {}
  for (const h of process.argv.slice(2)) {
    const t = fs.readFileSync(`${__dirname}/project/${h}.dc.html`, 'utf8')
    const p = await b.newPage({ viewport: { width: 390, height: 844 } })
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>${/<style>([\s\S]*?)<\/style>/.exec(t)[1]}</style><body>${/<\/helmet>([\s\S]*?)<\/x-dc>/.exec(t)[1]}</body>`)
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(120)
    r[h] = await p.evaluate(() => { const c = document.body.firstElementChild, d = c.firstElementChild, u = d.lastElementChild.getBoundingClientRect(); let max = 0; for (const e of c.querySelectorAll('*')) max = Math.max(max, e.getBoundingClientRect().bottom)
      const hs = [...d.children].map((e) => Math.round(e.getBoundingClientRect().top)); let encima = 0; const ks = [...d.children].map((e) => e.getBoundingClientRect()); ks.forEach((k, i) => { if (i && k.top < ks[i - 1].bottom - 9) encima++ })
      return { pantalla: c.scrollHeight + ' de 844', dentro: d.scrollHeight + ' de ' + d.clientHeight, ultimo: Math.round(u.bottom), max: Math.round(max), encima } })
    await p.close()
  }
  console.log(Object.entries(r).map(([k, v]) => k + ' ' + JSON.stringify(v)).join('\n')); await b.close()
})()
