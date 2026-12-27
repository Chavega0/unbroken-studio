// Revisión automática: desbordes, textos encimados, errores de consola
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [320, 360, 390, 600, 700, 761, 860, 961, 1041, 1280, 1600]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    const errs = [];
    p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => {
      const out = { sw: document.documentElement.scrollWidth, over: [], clip: [], small: {}, font: document.fonts.check('16px Montserrat') };
      const W = document.documentElement.clientWidth;
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (el.closest('.vh,#tip')) continue;
        if (r.right > W + 1 || r.left < -1) out.over.push(el.tagName + '.' + (el.className.baseVal ?? el.className) + ' ' + Math.round(r.left) + '-' + Math.round(r.right) + ' ' + (el.textContent || '').trim().slice(0, 40));
        if (!el.closest('svg') && el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0 && cs.overflowX !== 'visible' && el.children.length < 3) out.clip.push(el.tagName + '.' + el.className + ' ' + (el.textContent || '').trim().slice(0, 50));
        const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
        if (own && !el.closest('svg')) { const f = parseFloat(cs.fontSize); if (f < 13) out.small[f + ' ' + el.tagName + '.' + el.className + ' < ' + el.parentElement.className] = (el.textContent || '').trim().slice(0, 30); }
      }
      return out;
    });
    console.log('== ' + w, 'scrollWidth', r.sw, 'errores', errs.length, errs.slice(0, 3));
    console.log('  fuera:', r.over.length, r.over.slice(0, 14));
    console.log('  recortado:', r.clip.length, r.clip.slice(0, 8));
    if (w === 390 || w === 1200) console.log('  <12px:', r.small);
    await p.close();
  }
  await b.close();
})();
