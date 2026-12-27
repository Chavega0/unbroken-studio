// Todos los anchos a la vez: desbordes, recortes, letra chica y errores
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  await Promise.all([320, 360, 390, 430, 600, 641, 700, 761, 860, 961, 1041, 1161, 1280, 1600].map(async w => {
    const p = await b.newPage({ viewport: { width: w, height: 900 } }); const errs = [];
    p.on('console', m => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => {
      const W = document.documentElement.clientWidth, o = { alto: document.documentElement.scrollHeight, sw: document.documentElement.scrollWidth, fuera: [], corte: [], chica: [] };
      for (const el of document.querySelectorAll('main *, footer *')) {
        if (el.closest('.vh,.lg,symbol')) continue; const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (!r.width || cs.visibility === 'hidden') continue;
        const t = (el.textContent || '').trim().slice(0, 40);
        if (r.right > W + 1 || r.left < -1) o.fuera.push(el.tagName + ' ' + t);
        if (!el.closest('svg') && cs.overflowX !== 'visible' && el.scrollWidth > el.clientWidth + 1) o.corte.push(el.className + ' ' + t);
        if (!el.closest('svg') && [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(cs.fontSize) < 13) o.chica.push(cs.fontSize + ' ' + t);
      } return o; });
    console.log(w, JSON.stringify({ ...r, errs })); await p.close();
  })); await b.close();
})();
