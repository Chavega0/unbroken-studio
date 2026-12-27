// Qué elemento se sale del ancho de página en modo impresión
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 907, height: 1173 } });
  await p.goto('file:///home/user/unbroken-plan/index.html'); await p.emulateMedia({ media: 'print' }); await p.evaluate(() => document.fonts.ready);
  console.log(JSON.stringify(await p.evaluate(() => {
    const W = innerWidth, out = [];
    for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > W + 1 || r.left < -1)) out.push([e.tagName, e.className?.baseVal ?? e.className, e.closest('section')?.id || 'portada', Math.round(r.left), Math.round(r.right), (e.textContent || '').trim().slice(0, 30)]); }
    return { ancho: W, scrollWidth: document.documentElement.scrollWidth, body: document.body.scrollWidth, out: out.slice(0, 25) };
  }), null, 1));
  await b.close();
})();
