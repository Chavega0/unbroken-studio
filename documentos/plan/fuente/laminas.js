// Vista previa local de láminas (1920x1080) con el css del deck; avisa si algo se sale
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const D = process.argv[2], out = process.argv[3], ids = process.argv.slice(4); const css = fs.readFileSync(D + '/deck.css', 'utf8');
  const b = await chromium.launch();
  await Promise.all(ids.map(async id => { const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    await p.setContent(`<!doctype html><meta charset=utf-8><link rel=stylesheet href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap"><style>body{margin:0}section{width:1920px;height:1080px;position:relative;overflow:hidden}aside{display:none!important}${css}</style>${fs.readFileSync(`${D}/slides/${id}.html`, 'utf8')}`, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    const r = await p.evaluate(() => { const s = document.querySelector('section'); const hs = [...s.querySelectorAll('*')].filter(e => e.tagName !== 'ASIDE').map(e => e.getBoundingClientRect()); return { bajo: Math.round(Math.max(...hs.map(q => q.bottom))), derecha: Math.round(Math.max(...hs.map(q => q.right))) }; });
    console.log(id, 'límite 952/1792 →', r.bajo, r.derecha); await p.screenshot({ path: `${out}-${id}.png` }); await p.close(); }));
  await b.close();
})();
