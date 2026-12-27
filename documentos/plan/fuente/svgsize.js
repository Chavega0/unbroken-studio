// Tamaño real en pantalla del texto dentro de los SVG y texto que se sale de su figura
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  await Promise.all([701, 720, 760, 801, 900, 1200, 390].map(async w => {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto('file:///home/user/unbroken-plan/index.html'); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => {
      const out = [], fuera = [];
      for (const t of document.querySelectorAll('figure svg text')) {
        if (!t.getClientRects().length) continue;
        const px = parseFloat(getComputedStyle(t).fontSize) * t.getScreenCTM().a, r = t.getBoundingClientRect(), f = t.closest('figure').getBoundingClientRect();
        if (px < 12) out.push(px.toFixed(1) + ' ' + t.textContent.slice(0, 24));
        if (r.left < f.left + 4 || r.right > f.right - 4) fuera.push(t.textContent + ' ' + Math.round(r.left - f.left) + '/' + Math.round(f.right - r.right));
      }
      // texto encimado dentro del mismo SVG
      const hit = [];
      for (const s of document.querySelectorAll('figure svg')) {
        const ts = [...s.querySelectorAll('text')].filter(t => t.getClientRects().length).map(t => [t.textContent, t.getBoundingClientRect()]);
        for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) { const a = ts[i][1], c = ts[j][1]; const ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 2 && oy > 5) hit.push(ts[i][0] + ' × ' + ts[j][0]); }
      }
      return { chicos: out, fuera, hit };
    });
    console.log(w, JSON.stringify(r));
  }));
  await b.close();
})();
