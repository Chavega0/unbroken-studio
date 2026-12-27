// Altura de cada bloque de una sección en modo impresión (px a escala 1), para ver qué cabe en cada hoja
const { chromium } = require('playwright'); const esc = +(process.argv[3] || .8);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: Math.round(816 / esc), height: Math.round(1056 / esc) } });
  await p.goto('file:///home/user/unbroken-plan/index.html'); await p.emulateMedia({ media: 'print' }); await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(id => [...document.getElementById(id).children].map(c => { const q = c.getBoundingClientRect(), s = getComputedStyle(c); return [c.tagName, Math.round(q.height), parseInt(s.marginTop), parseInt(s.marginBottom), (c.querySelector('h4,h3,b')?.textContent || c.textContent).trim().slice(0, 48)]; }), process.argv[2]);
  console.log('hoja útil', Math.round(1056 / esc) - 54 - 62); r.forEach(x => console.log(x.join('\t'))); await b.close();
})();
