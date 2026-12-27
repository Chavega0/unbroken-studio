// node all.js ancho prefijo [ids…]: captura cada sección aislada, cuatro a la vez
const { chromium } = require('playwright');
(async () => {
  const [w, pre, ...only] = process.argv.slice(2);
  const b = await chromium.launch();
  const ids = only.length ? only : ['resumen','mercado','cliente','marca','organico','ads','ventas','experiencia','datos','calendario','pendientes','fuentes'];
  const work = async () => {
    const p = await b.newPage({ viewport: { width: +w, height: 900 } });
    await p.goto('file:///home/user/unbroken-plan/index.html', { waitUntil: 'load' });
    await p.evaluate(async () => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); });
    for (let id; id = ids.shift();) {
      await p.evaluate(i => { document.querySelectorAll('header.cover,footer').forEach(e => e.style.display = 'none'); document.querySelectorAll('main section').forEach(e => e.style.display = e.id === i ? '' : 'none'); scrollTo(0, 0); }, id);
      await p.screenshot({ path: `${pre}-${id}.png`, fullPage: true });
    }
    await p.close();
  };
  await Promise.all([work(), work(), work(), work()]);
  await b.close();
})();
