// Altura y visibilidad de cada renglón de tabla en varios anchos
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  await Promise.all([390, 700, 1280].map(async w => {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    console.log(w, await p.evaluate(() => {
      const o = [];
      for (const s of document.querySelectorAll('main section, main .hero')) {
        const cs = getComputedStyle(s), r = s.getBoundingClientRect();
        for (const tr of s.querySelectorAll('tbody tr')) { const q = tr.getBoundingClientRect(); if (q.height < 20 || q.bottom > r.bottom + 1) o.push([s.id, tr.textContent.slice(0, 30), Math.round(q.height), Math.round(q.bottom - r.bottom), cs.overflow, cs.contentVisibility]); }
      } return o; }));
    if (w === 1280) { const l = p.locator('#costos table').last(); console.log(await l.evaluate(t => [...t.rows].map(r => [r.cells[0].textContent, Math.round(r.getBoundingClientRect().height)]))); await l.scrollIntoViewIfNeeded(); await l.screenshot({ path: 'z6.png' }); }
    await p.close();
  })); await b.close();
})();
