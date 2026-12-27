// Deja un renglón de referencia + un bloque a la vez; si la referencia se corre, ese bloque encoge la página
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs'), os = require('os');
(async () => {
  const dir = fs.mkdtempSync('/tmp/claude-0/s/640385910151/scratchpad/pdf/bis-'), sec = process.argv[2];
  const b = await chromium.launch();
  const abre = async () => { const p = await b.newPage({ viewport: { width: 907, height: 1173 } }); await p.goto('file:///home/user/unbroken-plan/index.html'); await p.evaluate(async sec => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); document.querySelector('header.cover').remove(); document.querySelectorAll('main section').forEach(s => { if (s.id !== sec) s.remove(); }); const s = document.querySelector('main section'); window.K = [...s.children]; const r = document.createElement('p'); r.textContent = 'REFERENCIA'; s.prepend(r); await document.fonts.ready; }, sec); return p; };
  const ps = await Promise.all([0, 1, 2, 3].map(abre)); const n = await ps[0].evaluate(() => K.length); const cola = [...Array(n).keys()], out = [];
  await Promise.all(ps.map(async (p, w) => { while (cola.length) { const i = cola.shift();
    const que = await p.evaluate(i => { K.forEach((c, j) => c.style.setProperty('display', j === i ? '' : 'none', j === i ? '' : 'important')); const c = K[i]; return c.tagName + '.' + (c.className || '') + ' ' + (c.querySelector('h4,h3,b')?.textContent || c.textContent).trim().slice(0, 60); }, i);
    const f = `${dir}/w${w}.pdf`; await p.pdf({ path: f, printBackground: true, preferCSSPageSize: true, scale: 0.9 });
    const m = execFileSync('pdftotext', ['-bbox', f, '-']).toString().match(/xMin="([\d.]+)"[^>]*>REFERENCIA/); out.push([i, m ? +m[1] : null, que]); } }));
  out.sort((a, b) => a[0] - b[0]).forEach(o => { if (o[1] === null || o[1] < 32.3) console.log('ENCOGE', o[0], o[1], o[2]); }); console.log(n, 'bloques revisados'); await b.close(); fs.rmSync(dir, { recursive: true });
})();
