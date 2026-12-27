const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto('file:///home/user/unbroken-sistema/index.html', { waitUntil: 'load' });
  await p.click('#b3'); await p.waitForTimeout(300);
  console.log(await p.evaluate(() => { const q = document.getElementById('qr'); return [q.className, getComputedStyle(q.querySelector('svg')).opacity]; }));
  await p.locator('.phn').screenshot({ path: 'dbg.png' }); await b.close(); })();
