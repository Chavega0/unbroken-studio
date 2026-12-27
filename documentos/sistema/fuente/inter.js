// Recorre los cinco estatus con clic y con teclado; compara lo que dicen las tres pantallas
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const w of [1280, 390]) {
    const p = await b.newPage({ viewport: { width: w, height: 1000 }, deviceScaleFactor: 1 });
    const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.addStyleTag({ content: '.bar{position:static!important}' });
    for (let i = 0; i < 6; i++) {
      if (i % 2) { await p.focus('#b' + i); await p.keyboard.press('Enter'); } else await p.click('#b' + i);
      const r = await p.evaluate(() => {
        const t = i => document.getElementById(i).textContent;
        return { nom: [t('n-1'), t('n-2'), t('n-3'), t('r-p')].join(' | '), pres: [...document.querySelectorAll('.chp button')].map(x => x.getAttribute('aria-pressed')).join(), cel: [t('sta-t'), t('sta-d'), document.getElementById('sta-p').hidden ? '-' : t('sta-p'), t('hh-n') + '/' + t('hh-g'), t('hh-t'), t('px'), t('qr-t')].join(' | '), rec: [t('r-f'), t('r-t'), t('r-d'), t('r-x')].join(' | '), crm: [t('c-t'), document.getElementById('c-m').hidden ? '-' : t('c-m'), t('c-1'), t('c-2')].join(' | '), sw: document.documentElement.scrollWidth };
      });
      if (w === 1280) console.log(i, r); else console.log(i, 'ancho', r.sw);
      await p.locator('.scr').screenshot({ path: `e-${w}-${i}.png` });
    }
    // enlaces internos
    const rotos = await p.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].filter(a => !document.getElementById(a.getAttribute('href').slice(1))).map(a => a.href));
    console.log('errores', errs, 'anclas rotas', rotos);
    await p.close();
  }
  await b.close();
})();
