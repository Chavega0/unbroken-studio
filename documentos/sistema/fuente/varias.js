// node varias.js <ancho> <prefijo> <sel,sel,...>: una sola carga, varias capturas
const { chromium } = require('playwright');
(async () => {
  const [w, pre, sels] = process.argv.slice(2);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: 900 } });
  p.on('pageerror', e => console.log('ERROR', String(e)));
  await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.addStyleTag({ content: '.bar{position:static!important}' });
  for (const s of sels.split(',')) await p.locator(s).first().screenshot({ path: `${pre}-${s.replace(/\W/g, '')}.png` });
  await b.close();
})();
