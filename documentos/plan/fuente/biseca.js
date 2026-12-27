// Imprime cada sección sola y mide el margen izquierdo real: si es menor al pedido, esa sección encoge la página
const { chromium } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
(async () => {
  const dir = '/tmp/claude-0/s/640385910151/scratchpad/pdf/bis'; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p0 = await b.newPage(); await p0.goto('file:///home/user/unbroken-plan/index.html');
  const ids = await p0.evaluate(() => [...document.querySelectorAll('main section')].map(s => s.id)); await p0.close();
  const uno = async id => {
    const p = await b.newPage({ viewport: { width: 907, height: 1173 } }); await p.goto('file:///home/user/unbroken-plan/index.html');
    await p.evaluate(async id => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); if (id !== 'portada') { document.querySelector('header.cover').remove(); } document.querySelectorAll('main section').forEach(s => { if (s.id !== id) s.remove(); }); await document.fonts.ready; }, id);
    const f = `${dir}/${id}.pdf`; await p.pdf({ path: f, printBackground: true, preferCSSPageSize: true, scale: 0.9 }); await p.close();
    const t = execFileSync('pdftotext', ['-bbox', f, '-']).toString(); const xs = [...t.matchAll(/xMin="([\d.]+)"/g)].map(m => +m[1]); const xm = [...t.matchAll(/xMax="([\d.]+)"/g)].map(m => +m[1]);
    return `${id.padEnd(12)} margen izq ${Math.min(...xs).toFixed(1)}  der ${(612 - Math.max(...xm)).toFixed(1)}`;
  };
  const cola = ['portada', ...ids], out = []; await Promise.all([0, 1, 2, 3].map(async () => { while (cola.length) { const i = cola.shift(); out.push(await uno(i)); } }));
  console.log('pedido: 32.4 pt'); console.log(out.sort().join('\n')); await b.close();
})();
