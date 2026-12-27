// node figs.js ancho salida "título de figura"…: junta varias figuras en una hoja
const { chromium } = require('playwright');
(async () => {
  const [w, out, ...titles] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 } });
  await p.goto('file:///home/user/unbroken-plan/index.html');
  await p.evaluate(async ts => {
    document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await document.fonts.ready;
    const keep = new Set([...document.querySelectorAll('figure')].filter(f => ts.some(t => f.textContent.replace(/\s+/g, ' ').includes(t))));
    document.querySelectorAll('header,footer').forEach(e => e.remove());
    for (const s of document.querySelectorAll('main section')) for (const c of [...s.children]) if (!keep.has(c) && ![...keep].some(k => c.contains(k))) c.remove();
    document.querySelectorAll('main section').forEach(s => { if (!s.children.length) s.remove(); else s.style.cssText = 'padding:6px 0;margin:0;border:0'; });
    await Promise.all([...document.images].map(i => i.decode().catch(() => 0)));
  }, titles);
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
})();
