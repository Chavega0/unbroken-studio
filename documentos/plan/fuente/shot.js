// node shot.js ancho id salida  → captura de una sección, en tramos
const { chromium } = require('playwright');
(async () => {
  const [w, id, out, step = '1500'] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } });
  await p.goto('file:///home/user/unbroken-plan/index.html', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { await document.fonts.ready; document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => i.onload = i.onerror = r))); });
  const box = id === 'cover' ? { y: 0, h: await p.evaluate(() => document.querySelector('.cover').offsetHeight) } : await p.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }, id);
  let n = 0;
  for (let y = 0; y < box.h; y += +step) {
    await p.screenshot({ path: `${out}-${String(n).padStart(2, '0')}.png`, fullPage: true, clip: { x: 0, y: box.y + y, width: +w, height: Math.min(+step, box.h - y) } });
    n++;
  }
  console.log(id, w, 'alto', Math.round(box.h), 'tramos', n);
  await b.close();
})();
