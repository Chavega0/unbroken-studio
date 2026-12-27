// Prueba la barra de costo, las etiquetas emergentes y la restauración de lo escrito
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const url = 'file:///home/user/unbroken-plan/index.html';
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); const err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => m.type() === 'error' && err.push(m.text()));
  await p.goto(url);
  const leer = pg => pg.evaluate(() => ({ costo: document.getElementById('costo-ver').textContent, precio: document.getElementById('costo-precio').textContent, socios: [...document.querySelectorAll('#costo-bars i')].map(i => i.dataset.p + ':' + i.nextElementSibling.textContent) }));
  const ini = await leer(p);
  await p.focus('#costo-fijo'); for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowRight');
  const fin = await leer(p);
  const n = await p.locator('[data-t]:visible').count(); let ok = 0; const mal = [];
  const alguno = [0, Math.floor(n / 3), Math.floor(2 * n / 3), n - 1];
  for (const k of alguno) { const l = p.locator('[data-t]:visible').nth(k); await l.evaluate(e => { document.documentElement.style.scrollBehavior = 'auto'; e.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(150); await l.hover({ force: true }); await p.waitForTimeout(50); const v = await p.evaluate(() => { const t = document.getElementById('tip'), r = t.getBoundingClientRect(); return [t.classList.contains('on'), t.textContent, r.left >= 0 && r.right <= innerWidth && r.top >= 0]; }); v[0] && v[2] ? ok++ : mal.push(v); }
  // Una versión nueva recarga la página: lo que la persona movió debe volver
  const q = await b.newPage({ viewport: { width: 1200, height: 900 } }); q.on('pageerror', e => err.push(e.message));
  await q.addInitScript(() => { window.claude = { hot: { snapshot() {}, ready(f) { f({ _: [['costo-fijo', '120000', '180000']], n: 1 }); } } }; });
  await q.goto(url); await q.waitForTimeout(200);
  console.log(JSON.stringify({ ini, fin, etiquetas: n, probadas: ok, mal, restaurado: await leer(q), err }, null, 1));
  await b.close();
})();
