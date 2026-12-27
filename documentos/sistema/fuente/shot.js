// node shot.js <ancho> <salida> [selector] [escala]
const { chromium } = require('playwright');
(async () => {
  const [w, out, sel, esc] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: +(esc || 1) });
  p.on('pageerror', e => console.log('ERROR', String(e)));
  p.on('console', m => m.type() === 'error' && console.log('CONSOLA', m.text()));
  await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  if (sel && sel !== '-') await p.addStyleTag({ content: '.bar{position:static!important}' });
  if (sel && sel !== '-') await p.locator(sel).first().screenshot({ path: out });
  else await p.screenshot({ path: out, fullPage: sel !== '-' });
  console.log(await p.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight, document.fonts.check('16px Montserrat')]));
  await b.close();
})();
