// ¿Se pinta el último renglón de cada tabla? Captura el viewport con la tabla a la vista y a página completa
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  const l = p.locator('#costos table').last();
  await l.evaluate(t => t.scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(200);
  await p.screenshot({ path: 'z7.png' });
  console.log(await l.evaluate(t => { const r = t.rows[4], c = getComputedStyle(r.cells[0]), s = getComputedStyle(r); return [c.color, c.opacity, c.visibility, s.opacity, s.visibility, s.transform, r.cells[0].getBoundingClientRect().toJSON()]; }));
  await b.close();
})();
